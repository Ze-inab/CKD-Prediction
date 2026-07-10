using CKD_AI_CDSS.Application.Interfaces;
using MediatR;

namespace CKD_AI_CDSS.Application.Features.Doctor.Queries.GetPatientDetails
{
    public class GetPatientDetailsQueryHandler
    : IRequestHandler<GetPatientDetailsQuery, PatientDetailsResponse>
    {
        private readonly IPatientRepository _patientRepository;

        public GetPatientDetailsQueryHandler(
            IPatientRepository patientRepository)
        {
            _patientRepository = patientRepository;
        }

        public async Task<PatientDetailsResponse> Handle(
            GetPatientDetailsQuery request,
            CancellationToken cancellationToken)
        {
            var patient = await _patientRepository
                .GetPatientDetailsAsync(
                    request.PatientId,
                    cancellationToken);

            if (patient is null)
                throw new KeyNotFoundException("Patient not found");

            return patient;
        }
    }
}
