using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace CKD_AI_CDSS.Application.Features.Doctor.Queries.GetPatientMonitoringHistory
{
    public class PatientMonitoringHistoryResponse
    {
        public int PredictionId { get; set; }

        public string RiskLevel { get; set; } = string.Empty;

        public string TrendIndicator { get; set; } = string.Empty;

        public DateTime RecordedAt { get; set; }
    }
}
