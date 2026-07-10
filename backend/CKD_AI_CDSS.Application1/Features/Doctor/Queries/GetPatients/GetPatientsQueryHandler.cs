using CKD_AI_CDSS.Application.Interfaces;
using CKD_AI_CDSS.Domain.Entites;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace CKD_AI_CDSS.Application.Features.Doctor.Queries.GetPatients;

public class GetPatientsQueryHandler
    : IRequestHandler<GetPatientsQuery, List<PatientListDto>>
{
    private readonly IApplicationDbContext _context;

    public GetPatientsQueryHandler(IApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<List<PatientListDto>> Handle(
        GetPatientsQuery request,
        CancellationToken cancellationToken)
    {
        var query = _context.Patients
            .Include(p => p.LabReports)
            .Include(p => p.Predictions)
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(request.Search))
        {
            query = query.Where(p =>
                p.Name.Contains(request.Search));
        }

        return await query
            .Select(p => new PatientListDto
            {
                Id = p.Id,
                Name = p.Name,
                Age = p.Age,

                Gender = p.Gender.HasValue
                    ? p.Gender.Value.ToString()
                    : "N/A",

                Egfr = p.LabReports
                    .OrderByDescending(l => l.CreatedAt)
                    .Select(l => l.Egfr)
                    .FirstOrDefault(),

                Creatinine = p.LabReports
                    .OrderByDescending(l => l.CreatedAt)
                    .Select(l => l.Creatinine)
                    .FirstOrDefault(),

                Stage = p.Predictions
                    .OrderByDescending(pr => pr.CreatedAt)
                    .Select(pr => pr.Stage)
                    .FirstOrDefault() ?? "N/A",

                RiskLevel = p.Predictions
                    .OrderByDescending(pr => pr.CreatedAt)
                    .Select(pr => pr.RiskLevel.ToString())
                    .FirstOrDefault() ?? "Unknown"
            })
            .ToListAsync(cancellationToken);
    }
}