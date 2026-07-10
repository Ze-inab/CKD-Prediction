using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace CKD_AI_CDSS.Application.Interfaces
{
    public interface IPdfService
    {
        Task<byte[]> GenerateClinicalReportPdfAsync(
            int predictionId,
            CancellationToken cancellationToken);
    }
}
