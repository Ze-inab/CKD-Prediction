namespace CKD_AI_CDSS.Application.Services;

public class RetinalAnalysisResult
{
    public string Features { get; set; } = string.Empty;

    public string? FeatureImportance { get; set; }

    public string? HeatmapPath { get; set; }
}