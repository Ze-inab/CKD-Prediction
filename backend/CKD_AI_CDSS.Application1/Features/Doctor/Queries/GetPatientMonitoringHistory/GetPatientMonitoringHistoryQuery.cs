using MediatR;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace CKD_AI_CDSS.Application.Features.Doctor.Queries.GetPatientMonitoringHistory
{

    public record GetPatientMonitoringHistoryQuery(int PatientId)
        : IRequest<List<PatientMonitoringHistoryResponse>>;
}
