using CKD_AI_CDSS.Application.Interfaces;
using CKD_AI_CDSS.Application1.Services;
using CKD_AI_CDSS.Domain.Entites;
using CKD_AI_CDSS.Domain.Enums;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace CKD_AI_CDSS.Application.Features.AI.Commands;

public class RecalculatePatientAIHandler
    : IRequestHandler<RecalculatePatientAICommand, AIClinicalDashboardDto>
{
    private readonly IApplicationDbContext _context;
    private readonly IRiskCalculator _riskCalculator;
    private readonly MedicalReportGenerator _reportGenerator;

    // NOTE: RiskCalculator and MedicalReportGenerator are constructed directly
    // here rather than injected, to avoid requiring changes to DI/Program.cs
    // that weren't part of this task. If you'd like these registered as
    // scoped services instead (recommended for testability), add:
    //   services.AddScoped<IRiskCalculator, RiskCalculator>();
    //   services.AddScoped<MedicalReportGenerator>();
    // and take them as constructor parameters instead.
    public RecalculatePatientAIHandler(IApplicationDbContext context)
    {
        _context = context;
        _riskCalculator = new RiskCalculator();
        _reportGenerator = new MedicalReportGenerator();
    }

    public async Task<AIClinicalDashboardDto> Handle(
        RecalculatePatientAICommand request,
        CancellationToken cancellationToken)
    {
        var patient = await _context.Patients
            .Include(x => x.LabReports)
            .FirstOrDefaultAsync(x => x.UserId == request.UserId, cancellationToken);

        if (patient == null)
        {
            return BuildFallbackDashboard(
                "Patient not found",
                "Check user account",
                trend: "No Patient");
        }

        var reports = patient.LabReports
            .OrderByDescending(x => x.CreatedAt)
            .ToList();

        var latest = reports.FirstOrDefault();

        if (latest == null)
        {
            return BuildFallbackDashboard(
                "No lab reports yet",
                "Upload lab report",
                trend: "No Data");
        }

        // ---- Step: "Run AI Prediction" ----
        // Interim clinical-rule-based calculator. See RiskCalculator.cs for
        // where to plug in a real ML prediction service if one exists.
        var riskResult = _riskCalculator.Calculate(
            (double?)latest.Egfr,
            (double?)latest.Creatinine);

        if (!riskResult.HasSufficientData)
        {
            // eGFR was never extracted for this report. We cannot honestly
            // run the Rules Engine or invent a risk score, so we say so
            // explicitly instead of returning a fake result.
            return new AIClinicalDashboardDto
            {
                PatientState = new PatientStateDto
                {
                    Stage = 0,
                    Risk = "Unknown",
                    Trend = "Awaiting Lab Values"
                },
                AIInsights = new List<string>
                {
                    "Lab values have not been extracted for the latest report yet."
                },
                Recommendations = new List<string>
                {
                    "Please check back once report processing completes."
                },
                Charts = BuildCharts(reports),
                UIHints = new UIHintsDto
                {
                    SeverityColor = "gray",
                    ShowAlertBanner = false
                }
            };
        }

        int numericStage = CalculateStage((double)(latest.Egfr ?? 0));

        // ---- Step: "Run Clinical Rules Engine" / "Generate Recommendations" ----
        var medicalReport = _reportGenerator.Generate(riskResult.Level);

        // ---- Step: "Save AI Result" ----
        await SavePredictionAsync(latest.Id, riskResult, medicalReport, cancellationToken);

        // ---- Step: "Return Details DTO" (dashboard-shaped consumer of the same data) ----
        return new AIClinicalDashboardDto
        {
            PatientState = new PatientStateDto
            {
                Stage = numericStage,
                Risk = riskResult.Level.ToString(),
                Trend = medicalReport.Trend
            },
            AIInsights = new List<string>
            {
                $"eGFR is {latest.Egfr}",
                $"CKD stage estimated: {medicalReport.Stage}",
                medicalReport.Summary
            },
            Recommendations = medicalReport.ActionPlan,
            Charts = BuildCharts(reports),
            UIHints = new UIHintsDto
            {
                SeverityColor = riskResult.Level switch
                {
                    RiskLevel.High => "red",
                    RiskLevel.Medium => "amber",
                    _ => "green"
                },
                ShowAlertBanner = riskResult.Level == RiskLevel.High
            }
        };
    }

    /// <summary>
    /// Creates or updates the Prediction row for this lab report so that
    /// GetLabReportDetailsHandler has real data to read. This is the save
    /// step that was previously missing entirely.
    ///
    /// NOTE: "Prediction" and "LabReport" are fully-qualified below
    /// (CKD_AI_CDSS.Domain.Entites.*) rather than relying on the `using`
    /// directive. This project also has Application.Features.LabReport and
    /// Application.Features.Prediction *namespaces* (the feature folders),
    /// which are closer in scope than the `using` and would otherwise shadow
    /// the actual entity types, causing "is a namespace but used like a type".
    /// </summary>
    private async Task SavePredictionAsync(
        int labReportId,
        RiskCalculationResult riskResult,
        MedicalAiReport medicalReport,
        CancellationToken cancellationToken)
    {
        var prediction = await _context.Predictions
            .FirstOrDefaultAsync(p => p.LabReportId == labReportId, cancellationToken);

        bool isNew = prediction == null;
        if (isNew)
        {
            prediction = new CKD_AI_CDSS.Domain.Entites.Prediction { LabReportId = labReportId };
        }

        prediction!.ProbabilityScore = (decimal)riskResult.Score;
        prediction.RiskLevel = riskResult.Level;
        prediction.AiSummary = medicalReport.Summary;
        prediction.Stage = medicalReport.Stage;
        prediction.Trend = medicalReport.Trend;
        prediction.Symptoms = string.Join("|", medicalReport.Symptoms);
        prediction.ActionPlan = string.Join("|", medicalReport.ActionPlan);
        prediction.NextSteps = string.Join("|", medicalReport.NextSteps);

        // ProgressionEstimate / ShapValues intentionally left as-is here —
        // they should be populated by a real ML prediction service if one
        // exists in the solution. We don't fabricate plausible-looking
        // values for model-explainability fields.

        if (isNew)
        {
            _context.Predictions.Add(prediction);
        }

        await _context.SaveChangesAsync(cancellationToken);
    }

    private static ChartDto BuildCharts(List<CKD_AI_CDSS.Domain.Entites.LabReport> reports) => new ChartDto
    {
        EgfrTrend = reports.Select(x => (double)(x.Egfr ?? 0)).Reverse().ToList(),
        CreatinineTrend = reports.Select(x => (double)(x.Creatinine ?? 0)).Reverse().ToList()
    };

    private static AIClinicalDashboardDto BuildFallbackDashboard(
        string insight, string recommendation, string trend) => new AIClinicalDashboardDto
        {
            PatientState = new PatientStateDto { Stage = 0, Risk = "Unknown", Trend = trend },
            AIInsights = new List<string> { insight },
            Recommendations = new List<string> { recommendation },
            Charts = new ChartDto(),
            UIHints = new UIHintsDto { SeverityColor = "gray", ShowAlertBanner = false }
        };

    private int CalculateStage(double egfr)
    {
        if (egfr >= 90) return 1;
        if (egfr >= 60) return 2;
        if (egfr >= 30) return 3;
        if (egfr >= 15) return 4;
        return 5;
    }
}