using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace CKD_AI_CDSS.Application.Features.Admin.Queries.GetSystemMetrics
{
    

    public class SystemMetricsResponse
    {
        public int TotalUsers { get; set; }

        public int ActiveSessions { get; set; }

        public int PredictionsToday { get; set; }

        public double AverageAiResponseTime { get; set; }

        public double ErrorRate { get; set; }
    }
}
