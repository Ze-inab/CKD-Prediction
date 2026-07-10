namespace CKD_AI_CDSS.Application1.Services;

public interface ILabReportExtractionService
{
    Task<LabValues> ExtractAsync(string filePath);
}