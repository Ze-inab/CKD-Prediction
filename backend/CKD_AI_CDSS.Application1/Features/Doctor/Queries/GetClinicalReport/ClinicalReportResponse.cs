using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace CKD_AI_CDSS.Application.Features.Doctor.Queries.GetClinicalReport
{
    public class ClinicalReportResponse
    {
        public int PatientId { get; set; }
        public string PatientName { get; set; } = string.Empty;
        public int PredictionId { get; set; }
        public string RiskLevel { get; set; } = string.Empty;
        public decimal ProbabilityScore { get; set; }
    }
}
