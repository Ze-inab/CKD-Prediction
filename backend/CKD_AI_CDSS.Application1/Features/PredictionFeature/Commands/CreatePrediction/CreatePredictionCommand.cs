using Microsoft.AspNetCore.Http;

namespace CKD_AI_CDSS.Application.Features.Prediction.Commands.CreatePrediction
{
    public class CreatePredictionCommand
    {
        public int PatientId { get; set; }

        public IFormFile RetinalImage { get; set; } = null!;
    }
}