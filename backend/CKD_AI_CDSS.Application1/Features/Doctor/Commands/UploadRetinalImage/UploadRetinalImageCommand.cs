using MediatR;
using Microsoft.AspNetCore.Http;

namespace CKD_AI_CDSS.Application.Features.Doctor.Commands.UploadRetinalImage;

public record UploadRetinalImageCommand(
    int PatientId,
    int UploadedBy,
    IFormFile File
) : IRequest<UploadRetinalImageResponse>;