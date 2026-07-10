namespace CKD_AI_CDSS.Application.Features.LabReport.Queries;

public class LabReportResponse
{
    public int Id { get; set; }

    public string FileName { get; set; } = "";

    public string Status { get; set; } = "";

    public DateTime UploadedAt { get; set; }

    public string DownloadUrl { get; set; } = "";
}