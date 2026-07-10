using CKD_AI_CDSS.Application.Interfaces;
using CKD_AI_CDSS.Application1.Interfaces;
using CKD_AI_CDSS.Domain.Entites;
using CKD_AI_CDSS.Domain.Enums;

namespace CKD_AI_CDSS.Application.Features.Prediction.Commands.CreatePrediction;

public class CreatePredictionCommandHandler
{
    private readonly IPatientRepository _patientRepository;
    private readonly IPredictionRepository _predictionRepository;
    private readonly ILabReportRepository _labRepository;
    private readonly IPredictionEngine _engine;
    private readonly IApplicationDbContext _context;

    public CreatePredictionCommandHandler(
        IPatientRepository patientRepository,
        IPredictionRepository predictionRepository,
        ILabReportRepository labRepository,
        IPredictionEngine engine,
        IApplicationDbContext context)
    {
        _patientRepository = patientRepository;
        _predictionRepository = predictionRepository;
        _labRepository = labRepository;
        _engine = engine;
        _context = context;
    }

    public async Task<CreatePredictionResponse> Handle(
        CreatePredictionCommand request,
        CancellationToken cancellationToken)
    {
        // ================= Patient =================

        var patient = await _patientRepository.GetByIdAsync(
            request.PatientId,
            cancellationToken);

        if (patient == null)
            throw new Exception("Patient not found");

        // ================= Latest Lab =================

        var lab = await _labRepository.GetLatestAsync(
            request.PatientId,
            cancellationToken);

        if (lab == null)
            throw new Exception("Lab report not found");

        // ================= AI Prediction =================

        var result = await _engine.PredictAsync(
            patient,
            lab,
            request.RetinalImage);

        // ================= Save Prediction =================

        var prediction = new Domain.Entites.Prediction 
        {
            PatientId = patient.Id,
            LabReportId = lab.Id,
            RiskLevel = result.risk,
            ProbabilityScore = result.score,
            ProgressionEstimate = "",
            ShapValues = "",
            UpdatedAt = DateTime.UtcNow
        };

        await _predictionRepository.AddAsync(
            prediction,
            cancellationToken);

        // ================= Audit Log =================

        await _context.AuditLogs.AddAsync(new AuditLog
        {
            UserId = patient.UserId,
            Action = "Prediction",
            Details = "AI Prediction Created",
            Timestamp = DateTime.UtcNow
        }, cancellationToken);

        await _context.SaveChangesAsync(cancellationToken);

        // ================= Monitoring =================

        await _predictionRepository.AddMonitoringHistoryAsync(
            new MonitoringHistory
            {
                PatientId = patient.Id,
                PredictionId = prediction.Id,
                RiskLevel = result.risk,
                TrendIndicator = TrendIndicator.Stable,
                RecordedAt = DateTime.UtcNow
            },
            cancellationToken);

        // ================= Response =================

        return new CreatePredictionResponse
        {
            PredictionId = prediction.Id,
            RiskLevel = result.risk,
            ProbabilityScore = result.score
        };
    }
}