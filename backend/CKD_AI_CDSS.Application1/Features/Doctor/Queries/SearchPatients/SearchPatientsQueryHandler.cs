using MediatR;
using CKD_AI_CDSS.Application.Interfaces;

namespace CKD_AI_CDSS.Application.Features.Doctor.Queries.SearchPatients;

public class SearchPatientsQueryHandler
    : IRequestHandler<SearchPatientsQuery,
        List<PatientSearchResponse>>
{
    private readonly IPatientRepository _patientRepository;

    public SearchPatientsQueryHandler(
        IPatientRepository patientRepository)
    {
        _patientRepository = patientRepository;
    }

    public async Task<List<PatientSearchResponse>> Handle(
        SearchPatientsQuery request,
        CancellationToken cancellationToken)
    {
        return await _patientRepository.SearchPatientsAsync(
            request.Query,
            cancellationToken);
    }
}