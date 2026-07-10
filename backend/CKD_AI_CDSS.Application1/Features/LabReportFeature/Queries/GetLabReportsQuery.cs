using CKD_AI_CDSS.Application.Features.Patient.Queries.GetLabReports;
using MediatR;

namespace CKD_AI_CDSS.Application.Features.LabReport.Queries;

public record GetLabReportsQuery(
    int PatientId)
    : IRequest<List<LabReportResponse>>;