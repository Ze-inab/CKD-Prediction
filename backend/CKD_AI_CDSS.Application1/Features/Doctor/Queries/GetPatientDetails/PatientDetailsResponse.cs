namespace CKD_AI_CDSS.Application.Features.Doctor.Queries.GetPatientDetails;

public class PatientDetailsResponse
{
    // ================= PATIENT =================

    public int PatientId { get; set; }

    public string Name { get; set; } = string.Empty;

    public int? Age { get; set; }

    public string Gender { get; set; } = string.Empty;

    public string MedicalHistory { get; set; } = string.Empty;

    public string Symptoms { get; set; } = string.Empty;

    public string LifestyleInfo { get; set; } = string.Empty;

    // ================= LATEST LAB REPORT =================

    public decimal? Egfr { get; set; }

    public decimal? Creatinine { get; set; }

    // ================= AI PREDICTION =================

    public string RiskLevel { get; set; } = string.Empty;

    public decimal ProbabilityScore { get; set; }

    public string Stage { get; set; } = string.Empty;

    public string Trend { get; set; } = string.Empty;

    public string AiSummary { get; set; } = string.Empty;

    public List<string> ActionPlan { get; set; } = new();

    public List<string> NextSteps { get; set; } = new();

    public List<string> AiSymptoms { get; set; } = new();

    public DateTime? LastPredictionDate { get; set; }
}