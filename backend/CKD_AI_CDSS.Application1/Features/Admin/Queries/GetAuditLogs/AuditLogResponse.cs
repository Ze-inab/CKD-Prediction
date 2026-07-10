namespace CKD_AI_CDSS.Application.Features.Admin.Queries.GetAuditLogs;

public class AuditLogResponse
{
    public int Id { get; set; }

    public int? UserId { get; set; }

    public string User { get; set; } = string.Empty;

    public string Role { get; set; } = string.Empty;

    public string Action { get; set; } = string.Empty;

    public string Details { get; set; } = string.Empty;

    public string Status { get; set; } = "success";

    public DateTime Timestamp { get; set; }
}