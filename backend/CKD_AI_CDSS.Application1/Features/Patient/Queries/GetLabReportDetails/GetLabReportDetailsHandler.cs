using CKD_AI_CDSS.Application.Interfaces;
using CKD_AI_CDSS.Application1.Features.Patient.Queries.GetLabReportDetails;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace CKD_AI_CDSS.Application.Features.Patient.Queries.GetLabReportDetails;

public class GetLabReportDetailsHandler
    : IRequestHandler<GetLabReportDetailsQuery, LabReportDetailsResponse?>
{
    private readonly IApplicationDbContext _context;

    public GetLabReportDetailsHandler(
        IApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<LabReportDetailsResponse?> Handle(
        GetLabReportDetailsQuery request,
        CancellationToken cancellationToken)
    {
        // ================= Report =================

        var labReport = await _context.LabReports
            .FirstOrDefaultAsync(
                x => x.Id == request.LabReportId,
                cancellationToken);

        if (labReport == null)
            return null;

        // ================= Prediction =================

        var prediction = await _context.Predictions
            .FirstOrDefaultAsync(
                x => x.LabReportId == request.LabReportId,
                cancellationToken);

        // ================= Patient =================

        var patient = await _context.Patients
            .FirstOrDefaultAsync(
                x => x.Id == labReport.PatientId,
                cancellationToken);

        if (patient == null)
            return null;

        // ================= Response =================

        var response = new LabReportDetailsResponse
        {
            Id = labReport.Id,
            CreatedAt = labReport.CreatedAt,
            FilePath = labReport.FilePath,
            Status = labReport.Status.ToString(),

            Egfr = labReport.Egfr,
            Creatinine = labReport.Creatinine
        };

        if (prediction != null)
        {
            response.RiskScore = prediction.ProbabilityScore;
            response.RiskLevel = prediction.RiskLevel.ToString();
            response.ProgressionEstimate = prediction.ProgressionEstimate;
            response.ShapValues = prediction.ShapValues;

            response.Summary = prediction.AiSummary ?? "";
            response.Stage = prediction.Stage ?? "";
            response.Trend = prediction.Trend ?? "";

            response.Symptoms = string.IsNullOrWhiteSpace(prediction.Symptoms)
                ? new List<string>()
                : prediction.Symptoms.Split('|').ToList();

            response.ActionPlan = string.IsNullOrWhiteSpace(prediction.ActionPlan)
                ? new List<string>()
                : prediction.ActionPlan.Split('|').ToList();

            response.NextSteps = string.IsNullOrWhiteSpace(prediction.NextSteps)
                ? new List<string>()
                : prediction.NextSteps.Split('|').ToList();
        }

        return response;
    }
}