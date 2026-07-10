using CKD_AI_CDSS.Application.Interfaces;
using MediatR;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace CKD_AI_CDSS.Application.Features.Doctor.Queries.GetPatientMonitoringHistory
{
    public class GetPatientMonitoringHistoryQueryHandler
    : IRequestHandler<
        GetPatientMonitoringHistoryQuery,
        List<PatientMonitoringHistoryResponse>>
    {
        private readonly IPatientRepository _patientRepository;

        public GetPatientMonitoringHistoryQueryHandler(
            IPatientRepository patientRepository)
        {
            _patientRepository = patientRepository;
        }

        public async Task<List<PatientMonitoringHistoryResponse>>
            Handle(
                GetPatientMonitoringHistoryQuery request,
                CancellationToken cancellationToken)
        {
            return await _patientRepository
                .GetPatientMonitoringHistoryAsync(
                    request.PatientId,
                    cancellationToken);
        }
    }
}
