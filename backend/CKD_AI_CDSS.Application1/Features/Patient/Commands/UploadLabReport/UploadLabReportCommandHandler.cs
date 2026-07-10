using CKD_AI_CDSS.Application.Interfaces;
using CKD_AI_CDSS.Application.Services;
using CKD_AI_CDSS.Application1.Services;
using CKD_AI_CDSS.Domain.Entites;
using CKD_AI_CDSS.Domain.Enums;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace CKD_AI_CDSS.Application.Features.Patient.Commands.UploadLabReport;

public class UploadLabReportCommandHandler
    : IRequestHandler<UploadLabReportCommand, int>
{
    private readonly IApplicationDbContext _context;
    private readonly IPredictionRepository _predictionRepository;
    private readonly PredictionEngineService _predictionEngine;
    private readonly MedicalReportGenerator _reportGenerator;
    private readonly ILabReportExtractionService _extractor;

    public UploadLabReportCommandHandler(
        IApplicationDbContext context,
        IPredictionRepository predictionRepository,
        PredictionEngineService predictionEngine,
        MedicalReportGenerator reportGenerator,
        ILabReportExtractionService extractor)
    {
        _context = context;
        _predictionRepository = predictionRepository;
        _predictionEngine = predictionEngine;
        _reportGenerator = reportGenerator;
        _extractor = extractor;
    }

    public async Task<int> Handle(
        UploadLabReportCommand request,
        CancellationToken cancellationToken)
    {
        // ================= Save File =================

        var uploadsFolder = Path.Combine(
            Directory.GetCurrentDirectory(),
            "Uploads",
            "LabReports");

        Directory.CreateDirectory(uploadsFolder);

        var fileName = $"{Guid.NewGuid()}_{request.File.FileName}";
        var filePath = Path.Combine(uploadsFolder, fileName);

        using (var stream = new FileStream(filePath, FileMode.Create))
        {
            await request.File.CopyToAsync(stream, cancellationToken);
        }

        // ================= Get Patient =================

        var patient = await _context.Patients
            .FirstOrDefaultAsync(
                x => x.UserId == request.UserId,
                cancellationToken);

        if (patient == null)
            throw new Exception("Patient not found");

        // ================= Save Report =================

        var report = new Domain.Entites.LabReport 
        {
            PatientId = patient.Id,
            FilePath = filePath,
            Status = ProcessingStatus.Pending
        };

        _context.LabReports.Add(report);

        await _context.SaveChangesAsync(cancellationToken);

        // ================= Extract Lab Values =================

        var values = await _extractor.ExtractAsync(filePath);

        report.Egfr = values.Egfr;
        report.Creatinine = values.Creatinine;

        await _context.SaveChangesAsync(cancellationToken);

        // ================= Calculate Risk =================

        var riskCalculator = new RiskCalculator();

        var riskResult = riskCalculator.Calculate(
            (double?)report.Egfr,
            (double?)report.Creatinine);

        // ================= Generate Medical Report =================

        var medicalReport = _reportGenerator.Generate(
            riskResult.Level);

        // ================= Save Prediction =================

        var prediction = new Domain.Entites.Prediction 
        {
            PatientId = patient.Id,
            LabReportId = report.Id,

            RiskLevel = riskResult.Level,
            ProbabilityScore = (decimal)riskResult.Score,

            UpdatedAt = DateTime.UtcNow,
            ProgressionEstimate = "",
            ShapValues = "",

            AiSummary = medicalReport.Summary,
            Stage = medicalReport.Stage,
            Trend = medicalReport.Trend,

            Symptoms = string.Join("|", medicalReport.Symptoms),
            ActionPlan = string.Join("|", medicalReport.ActionPlan),
            NextSteps = string.Join("|", medicalReport.NextSteps)
        };

        await _predictionRepository.AddAsync(
            prediction,
            cancellationToken);

        // ================= Monitoring History =================

        await _predictionRepository.AddMonitoringHistoryAsync(
            new MonitoringHistory
            {
                PatientId = patient.Id,
                PredictionId = prediction.Id,
                RiskLevel = riskResult.Level,
                RiskLevelSnapshot = riskResult.Level,
                TrendIndicator = TrendIndicator.Stable,
                RecordedAt = DateTime.UtcNow
            },
            cancellationToken);

        // ================= Update Report =================

        report.Status = ProcessingStatus.Completed;

        await _context.SaveChangesAsync(cancellationToken);

        // ================= Audit =================

        await _context.AuditLogs.AddAsync(
            new AuditLog
            {
                UserId = request.UserId,
                Action = "Upload Lab Report",
                Details = $"Lab Report #{report.Id} uploaded and analyzed",
                Timestamp = DateTime.UtcNow
            },
            cancellationToken);

        await _context.SaveChangesAsync(cancellationToken);

        return report.Id;
    }
}