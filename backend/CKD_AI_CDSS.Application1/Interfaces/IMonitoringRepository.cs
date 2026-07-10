using CKD_AI_CDSS.Domain.Entites;

namespace CKD_AI_CDSS.Application.Interfaces;

public interface IMonitoringRepository
{
    Task<List<MonitoringHistory>> GetMonitoringHistoryAsync(int patientId, CancellationToken cancellationToken);

    Task<List<MonitoringHistory>> GetByPatientIdAsync(int patientId);

    Task AddAsync(MonitoringHistory entity);
}