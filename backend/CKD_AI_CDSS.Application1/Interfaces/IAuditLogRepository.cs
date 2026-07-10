using CKD_AI_CDSS.Application.Features.Admin.Queries.GetAuditLogs;
using CKD_AI_CDSS.Domain.Entites;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace CKD_AI_CDSS.Application.Interfaces
{
    public interface IAuditLogRepository
    {
        Task AddAsync(AuditLog entity);
        Task<List<AuditLog>> GetAllAsync();
        Task<List<AuditLog>> GetAuditLogsAsync(CancellationToken cancellationToken);
    }
}
