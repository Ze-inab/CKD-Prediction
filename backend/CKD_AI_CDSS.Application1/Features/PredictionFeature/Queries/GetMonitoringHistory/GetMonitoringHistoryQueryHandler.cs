using CKD_AI_CDSS.Application.Interfaces;
using MediatR;

namespace CKD_AI_CDSS.Application.Features.Monitoring.Queries.GetMonitoringHistory;

public class GetMonitoringHistoryQueryHandler
    : IRequestHandler<GetMonitoringHistoryQuery, List<MonitoringHistoryResponse>>
{
    private readonly IMonitoringRepository _repository;

    public GetMonitoringHistoryQueryHandler(IMonitoringRepository repository)
    {
        _repository = repository;
    }

    public async Task<List<MonitoringHistoryResponse>> Handle(
        GetMonitoringHistoryQuery request,
        CancellationToken cancellationToken)
    {
        var data = await _repository.GetMonitoringHistoryAsync(
            request.PatientId,
            cancellationToken);

        return data.Select(x => new MonitoringHistoryResponse
        {
            PredictionId = x.PredictionId,
            RiskLevel = x.RiskLevel.ToString(),
            TrendIndicator = x.TrendIndicator.ToString(),
            RecordedAt = x.RecordedAt
        }).ToList();
    }
}