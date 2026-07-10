using MediatR;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace CKD_AI_CDSS.Application.Features.Doctor.Queries.GetClinicalReport
{
    public record GetClinicalReportQuery(
     int PatientId,
     int PredictionId)
     : IRequest<ClinicalReportResponse>;
}
