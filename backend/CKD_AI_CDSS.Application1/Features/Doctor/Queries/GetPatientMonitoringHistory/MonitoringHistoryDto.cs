using CKD_AI_CDSS.Domain.Enums;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace CKD_AI_CDSS.Application.Features.Doctor.Queries.GetPatientMonitoringHistory
{
    public class MonitoringHistoryDto
    {
        public DateTime RecordedAt { get; set; }

        public RiskLevel RiskLevelSnapshot { get; set; }

        public TrendIndicator TrendIndicator { get; set; }
    }
}
