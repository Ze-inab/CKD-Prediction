using CKD_AI_CDSS.Application.Interfaces;
using MediatR;

namespace CKD_AI_CDSS.Application.Features.Admin.Queries.GetAuditLogs;

public class GetAuditLogsQueryHandler
    : IRequestHandler<GetAuditLogsQuery, List<AuditLogResponse>>
{
    private readonly IAuditLogRepository _auditLogRepository;

    public GetAuditLogsQueryHandler(IAuditLogRepository auditLogRepository)
    {
        _auditLogRepository = auditLogRepository;
    }

    public async Task<List<AuditLogResponse>> Handle(
        GetAuditLogsQuery request,
        CancellationToken cancellationToken)
    {
        var logs = await _auditLogRepository.GetAuditLogsAsync(cancellationToken);

        return logs
            .OrderByDescending(x => x.Timestamp)
            .Select(x => new AuditLogResponse
            {
                Id = x.Id,
                UserId = x.UserId,
                User = x.User?.Name ?? "Unknown",
                Role = x.User?.Role.ToString() ?? "",
                Action = x.Action,
                Details = x.Details,
                Timestamp = x.Timestamp,
                Status = "success"
            })
            .ToList();
    }
}