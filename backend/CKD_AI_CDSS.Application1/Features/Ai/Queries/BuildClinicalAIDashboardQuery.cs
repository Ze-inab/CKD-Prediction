//using CKD_AI_CDSS.Application.Interfaces;
//using MediatR;
//using Microsoft.EntityFrameworkCore;

//namespace CKD_AI_CDSS.Application1.Features.AI.Queries;

//public class BuildClinicalAIDashboardHandler
//    : IRequestHandler<BuildClinicalAIDashboardQuery, object>
//{
//    private readonly IApplicationDbContext _context;

//    public BuildClinicalAIDashboardHandler(IApplicationDbContext context)
//    {
//        _context = context;
//    }

//    public async Task<object> Handle(
//        BuildClinicalAIDashboardQuery request,
//        CancellationToken cancellationToken)
//    {
//        var patient = await _context.Patients
//            .Include(x => x.LabReports)
//            .FirstAsync(x => x.Id == request.PatientId);

//        return new
//        {
//            patientId = patient.Id,
//            aiState = "OK",
//            message = "Clinical AI dashboard ready"
//        };
//    }
//}