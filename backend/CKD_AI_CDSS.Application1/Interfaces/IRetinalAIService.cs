using CKD_AI_CDSS.Application.Services;

namespace CKD_AI_CDSS.Application.Interfaces;

public interface IRetinalAIService
{
    Task<RetinalAnalysisResult> AnalyzeAsync(string imagePath);
}