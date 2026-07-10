using MediatR;

namespace CKD_AI_CDSS.Application.Features.Monitoring.Queries.GetMonitoringHistory;

public record GetMonitoringHistoryQuery(
    int PatientId)
    : IRequest<List<MonitoringHistoryResponse>>;