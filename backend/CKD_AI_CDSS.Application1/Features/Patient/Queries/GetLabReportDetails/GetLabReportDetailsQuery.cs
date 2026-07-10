using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using CKD_AI_CDSS.Application.Features.Patient.Queries.GetLabReportDetails;
using MediatR;
namespace CKD_AI_CDSS.Application1.Features.Patient.Queries.GetLabReportDetails
{
    public record GetLabReportDetailsQuery(
        int LabReportId)
        : IRequest<LabReportDetailsResponse>;
}
