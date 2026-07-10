namespace CKD_AI_CDSS.Application.Features.Monitoring.Queries.GetMonitoringHistory;

public class MonitoringHistoryResponse
{
    public int PredictionId { get; set; }

    public string RiskLevel { get; set; } = string.Empty;

    public string TrendIndicator { get; set; } = string.Empty;

    public DateTime RecordedAt { get; set; }
}