using CKD_AI_CDSS.Application.Features.Doctor.Queries.GetPatientDetails;
using CKD_AI_CDSS.Application.Features.Doctor.Queries.GetPatientMonitoringHistory;
using CKD_AI_CDSS.Application.Features.Doctor.Queries.SearchPatients;
using CKD_AI_CDSS.Domain.Entites;

namespace CKD_AI_CDSS.Application.Interfaces
{
    public interface IPatientRepository
    {
        Task<Patient?> GetByIdAsync(int patientId, CancellationToken cancellationToken);

        Task<List<PatientSearchResponse>> SearchPatientsAsync(string query, CancellationToken cancellationToken);

        Task<PatientDetailsResponse?> GetPatientDetailsAsync(int patientId, CancellationToken cancellationToken);
        Task<Patient?> GetByUserIdAsync(int userId, CancellationToken cancellationToken);
        Task<List<PatientMonitoringHistoryResponse>> GetPatientMonitoringHistoryAsync(int patientId, CancellationToken cancellationToken);
        Task AddMonitoringHistoryAsync(MonitoringHistory history, CancellationToken cancellationToken);
        Task AddAsync(Patient patient, CancellationToken cancellationToken);
        Task UpdateAsync(Patient patient, CancellationToken cancellationToken);
        Task DeleteAsync(int patientId, CancellationToken cancellationToken);
        Task<bool> ExistsAsync(int patientId, CancellationToken cancellationToken);
    }
}
