using CKD_AI_CDSS.Application.Interfaces;
using CKD_AI_CDSS.Application1.Services;
using CKD_AI_CDSS.Domain.Entites;
using CKD_AI_CDSS.Domain.Enums;
using MediatR;

namespace CKD_AI_CDSS.Application.Features.LabReport.Commands.UploadLabReport;

public class UploadLabReportCommandHandler
    : IRequestHandler<UploadLabReportCommand, UploadLabReportResponse>
{
    private readonly ILabReportRepository _repository;
    private readonly IApplicationDbContext _context;
    private readonly ILabReportExtractionService _extractionService;

    public UploadLabReportCommandHandler(
        ILabReportRepository repository,
        IApplicationDbContext context,
        ILabReportExtractionService extractionService)
    {
        _repository = repository;
        _context = context;
        _extractionService = extractionService;
    }

    public async Task<UploadLabReportResponse> Handle(
        UploadLabReportCommand request,
        CancellationToken cancellationToken)
    {
        // ==========================================
        // Save File
        // ==========================================

        var uploadsFolder = Path.Combine(
            Directory.GetCurrentDirectory(),
            "Uploads",
            "LabReports");

        Directory.CreateDirectory(uploadsFolder);

        var fileName = $"{Guid.NewGuid()}_{request.File.FileName}";
        var filePath = Path.Combine(uploadsFolder, fileName);

        using (var stream = new FileStream(filePath, FileMode.Create))
        {
            await request.File.CopyToAsync(stream, cancellationToken);
        }

        // ==========================================
        // Extract Lab Values From PDF
        // ==========================================

        var values = await _extractionService.ExtractAsync(filePath);

        // ==========================================
        // Save Database Record
        // ==========================================

        var entity = new Domain.Entites.LabReport
        {
            PatientId = request.PatientId,

            FilePath = filePath,

            Egfr = values.Egfr,
            Creatinine = values.Creatinine,

            Status = ProcessingStatus.Processed,

            CreatedAt = DateTime.UtcNow
        };

        var id = await _repository.UploadLabReportAsync(
            entity,
            cancellationToken);

        // ==========================================
        // Audit Log
        // ==========================================

        await _context.AuditLogs.AddAsync(
            new AuditLog
            {
                UserId = request.PatientId,
                Action = "Upload",
                Details = $"Lab report uploaded (Id = {id})",
                Timestamp = DateTime.UtcNow
            },
            cancellationToken);

        await _context.SaveChangesAsync(cancellationToken);

        // ==========================================
        // Response
        // ==========================================

        return new UploadLabReportResponse
        {
            LabReportId = id,
            Status = ProcessingStatus.Processed.ToString()
        };
    }
}