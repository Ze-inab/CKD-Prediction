using MediatR;
using Microsoft.AspNetCore.Http;

namespace CKD_AI_CDSS.Application.Features.LabReport.Commands.UploadLabReport;

public record UploadLabReportCommand(
    int PatientId,
    IFormFile File)
    : IRequest<UploadLabReportResponse>;