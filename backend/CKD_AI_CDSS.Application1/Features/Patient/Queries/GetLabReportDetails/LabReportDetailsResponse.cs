namespace CKD_AI_CDSS.Application.Features.Patient.Queries.GetLabReportDetails;

public class LabReportDetailsResponse
{
    public int Id { get; set; }

    public DateTime CreatedAt { get; set; }

    public string FilePath { get; set; } = string.Empty;

    public string Status { get; set; } = string.Empty;

    public decimal RiskScore { get; set; }

    public decimal? Egfr { get; set; }

    public decimal? Creatinine { get; set; }

    public string RiskLevel { get; set; } = string.Empty;

    public string? ProgressionEstimate { get; set; }

    public string? ShapValues { get; set; }

    // ================= AI Report =================

    public string Summary { get; set; } = string.Empty;

    public string Stage { get; set; } = string.Empty;

    public string Trend { get; set; } = string.Empty;

    public List<string> Symptoms { get; set; } = new();

    public List<string> ActionPlan { get; set; } = new();

    public List<string> NextSteps { get; set; } = new();
}