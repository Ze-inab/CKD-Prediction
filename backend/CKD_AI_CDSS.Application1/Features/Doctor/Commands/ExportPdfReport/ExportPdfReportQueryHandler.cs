using CKD_AI_CDSS.Application.Features.Doctor.Commands.ExportPdfReport;
using CKD_AI_CDSS.Application.Interfaces;
using MediatR;

namespace CKD_AI_CDSS.Application.Features.Doctor.Queries.ExportPdfReport;

public class ExportPdfReportHandler
    : IRequestHandler<ExportPdfReportQuery, ExportPdfReportResponse>
{
    public async Task<ExportPdfReportResponse> Handle(
        ExportPdfReportQuery request,
        CancellationToken cancellationToken)
    {
        // مؤقتًا لحد ما تعملي PDF حقيقي

        return new ExportPdfReportResponse
        {
            FileContents = Array.Empty<byte>(),
            FileName = $"Report_{request.PredictionId}.pdf"
        };
    }
}