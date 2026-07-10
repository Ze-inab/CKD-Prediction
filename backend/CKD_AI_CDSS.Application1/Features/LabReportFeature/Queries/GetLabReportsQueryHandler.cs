using CKD_AI_CDSS.Application.Interfaces;
using MediatR;

namespace CKD_AI_CDSS.Application.Features.LabReport.Queries;

public class GetLabReportsQueryHandler
    : IRequestHandler<GetLabReportsQuery, List<LabReportResponse>>
{
    private readonly ILabReportRepository _repository;

    public GetLabReportsQueryHandler(ILabReportRepository repository)
    {
        _repository = repository;
    }

    public async Task<List<LabReportResponse>> Handle(
        GetLabReportsQuery request,
        CancellationToken cancellationToken)
    {
        var reports = await _repository.GetLabReportsAsync(
            request.PatientId,
            cancellationToken);

        return reports.Select(x => new LabReportResponse
        {
            Id = x.Id,
            //PatientId = x.PatientId,
            FileName = Path.GetFileName(x.FilePath),
            Status = x.Status.ToString(),
            UploadedAt = x.CreatedAt,
            DownloadUrl = $"/api/v1/patient/lab-report/{x.Id}/download",
            //CreatedAt = x.CreatedAt   
        }).ToList();
    }
}