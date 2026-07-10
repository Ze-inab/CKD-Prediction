namespace CKD_AI_CDSS.Application.Features.Prediction.Queries.GetLatestPrediction;

public class PredictionResponse
{
    public int PredictionId { get; set; }
    public int PatientId { get; set; }

    public string RiskLevel { get; set; } = string.Empty;

    public decimal ProbabilityScore { get; set; }

    public DateTime CreatedAt { get; set; }
}