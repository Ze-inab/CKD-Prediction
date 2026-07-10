using CKD_AI_CDSS.Application.Interfaces;
using MediatR;

namespace CKD_AI_CDSS.Application.Features.Admin.Queries.GetSystemMetrics;

public class GetSystemMetricsQueryHandler
    : IRequestHandler<GetSystemMetricsQuery, SystemMetricsResponse>
{
    private readonly ISystemMetricsRepository _systemMetricsRepository;

    public GetSystemMetricsQueryHandler(
        ISystemMetricsRepository systemMetricsRepository)
    {
        _systemMetricsRepository = systemMetricsRepository;
    }

    public async Task<SystemMetricsResponse> Handle(
        GetSystemMetricsQuery request,
        CancellationToken cancellationToken)
    {
        return await _systemMetricsRepository
            .GetSystemMetricsAsync(cancellationToken);
    }
}