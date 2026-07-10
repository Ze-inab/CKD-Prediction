using CKD_AI_CDSS.Application.Features.Doctor.Queries.GetClinicalReport;
using CKD_AI_CDSS.Application.Features.Prediction.Queries.GetLatestPrediction;
using CKD_AI_CDSS.Domain.Entites;

namespace CKD_AI_CDSS.Application.Interfaces
{
    public interface IPredictionRepository
    {
        Task<ClinicalReportResponse?> GetClinicalReportAsync(
            int patientId,
            int predictionId,
            CancellationToken cancellationToken);
        Task AddAsync(Prediction prediction, CancellationToken cancellationToken);
        Task AddMonitoringHistoryAsync(MonitoringHistory history, CancellationToken cancellationToken);
        Task<DateTime> ReviewReportAsync(
            int predictionId,
            CancellationToken cancellationToken);
        Task<PredictionResponse?> GetLatestPredictionAsync(
            int patientId,
           CancellationToken cancellationToken);
    }
}