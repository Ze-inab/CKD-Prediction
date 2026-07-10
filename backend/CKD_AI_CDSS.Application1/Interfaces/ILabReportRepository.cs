using CKD_AI_CDSS.Domain.Entites;

namespace CKD_AI_CDSS.Application.Interfaces;

public interface ILabReportRepository
{
    Task<int> UploadLabReportAsync(LabReport entity, CancellationToken cancellationToken);

    Task<List<LabReport>> GetLabReportsAsync(int patientId, CancellationToken cancellationToken);

    Task<LabReport?> GetByIdAsync(int id);
    Task<LabReport?> GetLatestAsync(int patientId, CancellationToken cancellationToken);

    Task<List<LabReport>> GetByPatientIdAsync(int patientId);

    Task AddAsync(LabReport entity);
}