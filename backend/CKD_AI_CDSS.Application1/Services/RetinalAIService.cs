using CKD_AI_CDSS.Application.Interfaces;
using CKD_AI_CDSS.Application1.Interfaces;

namespace CKD_AI_CDSS.Application.Services;

public class RetinalAIService : IRetinalAIService
{
    public async Task<RetinalAnalysisResult> AnalyzeAsync(string imagePath)
    {
        await Task.Delay(2000);

        return new RetinalAnalysisResult
        {
            Features = "Microaneurysms, Exudates",
            FeatureImportance = "Microaneurysms:0.84, Exudates:0.72",
            HeatmapPath = imagePath.Replace(".jpg", "_heatmap.jpg")
        };
    }
}