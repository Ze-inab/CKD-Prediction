using CKD_AI_CDSS.Domain.Entites;
using CKD_AI_CDSS.Domain.Enums;
using Microsoft.AspNetCore.Http;

namespace CKD_AI_CDSS.Application1.Interfaces
{
    public interface IPredictionEngine
    {
        Task<(RiskLevel risk, decimal score)> PredictAsync(
            Patient patient,
            LabReport lab,
            IFormFile retinalImage);
    }
}