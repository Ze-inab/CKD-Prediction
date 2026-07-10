using CKD_AI_CDSS.Application.Interfaces;
using MediatR;

namespace CKD_AI_CDSS.Application.Features.Doctor.Queries.GetClinicalReport;

public class GetClinicalReportQueryHandler
    : IRequestHandler<GetClinicalReportQuery, ClinicalReportResponse>
{
    private readonly IPredictionRepository _predictionRepository;

    public GetClinicalReportQueryHandler(
        IPredictionRepository predictionRepository)
    {
        _predictionRepository = predictionRepository;
    }

    public async Task<ClinicalReportResponse> Handle(
        GetClinicalReportQuery request,
        CancellationToken cancellationToken)
    {
        var report = await _predictionRepository
            .GetClinicalReportAsync(
                request.PatientId,
                request.PredictionId,
                cancellationToken);

        if (report is null)
            throw new KeyNotFoundException("Report not found");

        return report;
    }
}