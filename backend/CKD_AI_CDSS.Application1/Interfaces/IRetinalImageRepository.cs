using CKD_AI_CDSS.Domain.Entites;

namespace CKD_AI_CDSS.Application.Interfaces;

public interface IRetinalImageRepository
{
    Task<int> UploadImageAsync(RetinalImage image, CancellationToken cancellationToken);

    Task<RetinalImage?> GetByIdAsync(int id);

    Task<List<RetinalImage>> GetByPatientIdAsync(int patientId);

    Task AddAsync(RetinalImage entity);
}