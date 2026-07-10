using CKD_AI_CDSS.Application.Interfaces;
using MediatR;

namespace CKD_AI_CDSS.Application.Features.Prediction.Queries.GetLatestPrediction;

public class GetLatestPredictionQueryHandler
    : IRequestHandler<GetLatestPredictionQuery, PredictionResponse>
{
    private readonly IPredictionRepository _predictionRepository;

    public GetLatestPredictionQueryHandler(
        IPredictionRepository predictionRepository)
    {
        _predictionRepository = predictionRepository;
    }

    public async Task<PredictionResponse> Handle(
        GetLatestPredictionQuery request,
        CancellationToken cancellationToken)
    {
        var prediction = await _predictionRepository
            .GetLatestPredictionAsync(
                request.PatientId,
                cancellationToken);

        if (prediction is null)
            throw new KeyNotFoundException("Prediction not found");

        return prediction;
    }
}