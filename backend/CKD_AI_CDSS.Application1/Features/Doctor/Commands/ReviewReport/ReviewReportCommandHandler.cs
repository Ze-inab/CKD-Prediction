using CKD_AI_CDSS.Application.Interfaces;
using MediatR;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace CKD_AI_CDSS.Application.Features.Doctor.Commands.ReviewReport
{
    public class ReviewReportCommandHandler
     : IRequestHandler<ReviewReportCommand, DateTime>
    {
        private readonly IPredictionRepository _predictionRepository;

        public ReviewReportCommandHandler(
            IPredictionRepository predictionRepository)
        {
            _predictionRepository = predictionRepository;
        }

        public async Task<DateTime> Handle(
            ReviewReportCommand request,
            CancellationToken cancellationToken)
        {
            return await _predictionRepository
                .ReviewReportAsync(
                    request.PredictionId,
                    cancellationToken);
        }
    }
}
