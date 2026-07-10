using CKD_AI_CDSS.Application.Interfaces;
using CKD_AI_CDSS.Domain.Entites;
using CKD_AI_CDSS.Domain.Enums;
using MediatR;

namespace CKD_AI_CDSS.Application.Features.Doctor.Commands.UploadRetinalImage;

public class UploadRetinalImageCommandHandler
    : IRequestHandler<UploadRetinalImageCommand, UploadRetinalImageResponse>
{
    private readonly IRetinalImageRepository _repository;

    public UploadRetinalImageCommandHandler(IRetinalImageRepository repository)
    {
        _repository = repository;
    }

    public async Task<UploadRetinalImageResponse> Handle(
    UploadRetinalImageCommand request,
    CancellationToken cancellationToken)
    {
        // ==========================================
        // Save Image
        // ==========================================

        var uploadsFolder = Path.Combine(
            Directory.GetCurrentDirectory(),
            "Uploads",
            "RetinalImages");

        Directory.CreateDirectory(uploadsFolder);

        var fileName = $"{Guid.NewGuid()}_{request.File.FileName}";

        var filePath = Path.Combine(
            uploadsFolder,
            fileName);

        using (var stream = new FileStream(filePath, FileMode.Create))
        {
            await request.File.CopyToAsync(
                stream,
                cancellationToken);
        }

        // ==========================================
        // Save Database Record
        // ==========================================

        var entity = new RetinalImage
        {
            PatientId = request.PatientId,
            UploadedBy = request.UploadedBy,
            FileName = fileName,
            FilePath = filePath,
            Status = ProcessingStatus.Pending,
            CreatedAt = DateTime.UtcNow
        };

        var imageId = await _repository.UploadImageAsync(
            entity,
            cancellationToken);

        return new UploadRetinalImageResponse
        {
            ImageId = imageId,
            Status = "PENDING"
        };
    }
}