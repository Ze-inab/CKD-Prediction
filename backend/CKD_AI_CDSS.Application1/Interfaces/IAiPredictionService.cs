using CKD_AI_CDSS.Application1.DTOs.AI;
using Microsoft.AspNetCore.Http;

namespace CKD_AI_CDSS.Application1.Interfaces;

public interface IAiPredictionService
{
    Task<AiPredictionResult> PredictAsync(
        IFormFile retinalImage,
        PatientDataRequest request);
}