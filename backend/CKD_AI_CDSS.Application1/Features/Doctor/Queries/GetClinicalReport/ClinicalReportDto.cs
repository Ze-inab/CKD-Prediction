using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace CKD_AI_CDSS.Application.Features.Doctor.Queries.GetClinicalReport
{
    public class ClinicalReportDto
    {
        public string PatientName { get; set; } = string.Empty;

        public string RiskLevel { get; set; } = string.Empty;

        public decimal ProbabilityScore { get; set; }

        public decimal? Creatinine { get; set; }

        public decimal? Egfr { get; set; }

        public string? ProgressionEstimate { get; set; }
    }
}
