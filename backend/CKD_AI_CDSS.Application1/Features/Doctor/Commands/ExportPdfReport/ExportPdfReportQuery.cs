using MediatR;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace CKD_AI_CDSS.Application.Features.Doctor.Commands.ExportPdfReport
{

    public record ExportPdfReportQuery(
        int PredictionId)
        : IRequest<ExportPdfReportResponse>;
}
