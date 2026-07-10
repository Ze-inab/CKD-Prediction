using CKD_AI_CDSS.Domain.Enums;

namespace CKD_AI_CDSS.Application.Features.Prediction.Commands.CreatePrediction
{
    public class CreatePredictionResponse
    {
        public int PredictionId { get; set; }
        public RiskLevel RiskLevel { get; set; }
        public decimal ProbabilityScore { get; set; }
    }
}