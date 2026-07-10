using CKD_AI_CDSS.Application.Features.Admin.Queries.GetSystemMetrics;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace CKD_AI_CDSS.Application.Interfaces
{
    public interface ISystemMetricsRepository
    {
        Task<SystemMetricsResponse> GetSystemMetricsAsync(
            CancellationToken cancellationToken);
    }
}
