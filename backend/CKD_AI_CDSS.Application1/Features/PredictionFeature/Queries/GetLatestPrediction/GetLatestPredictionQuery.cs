using MediatR;

namespace CKD_AI_CDSS.Application.Features.Prediction.Queries.GetLatestPrediction;

public record GetLatestPredictionQuery(
    int PatientId)
    : IRequest<PredictionResponse>;