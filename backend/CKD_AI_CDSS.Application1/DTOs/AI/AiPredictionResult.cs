using CKD_AI_CDSS.Domain.Enums;

namespace CKD_AI_CDSS.Application1.DTOs.AI;

public class AiPredictionResult
{
    // الصورة بعد رفعها على HuggingFace
    public string ImageUrl { get; set; } = string.Empty;

    // Low / Medium / High
    public RiskLevel RiskLevel { get; set; } 

    // Stage 1 / Stage 2 / ...
    public string Stage { get; set; } = string.Empty;

    // توصية الـ AI
    public string Recommendation { get; set; } = string.Empty;

    // نسبة الثقة
    public decimal Probability { get; set; }

    // الرد الخام القادم من HuggingFace
    public string RawResponse { get; set; } = string.Empty;
}