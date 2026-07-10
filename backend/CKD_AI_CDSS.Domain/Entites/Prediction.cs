using CKD_AI_CDSS.Domain.Common;
using CKD_AI_CDSS.Domain.Enums;

namespace CKD_AI_CDSS.Domain.Entites
{
    public class Prediction : BaseEntity
    {
        public int PatientId { get; set; }
        public int LabReportId { get; set; }
        public int? RetinalAnalysisId { get; set; }

        public RiskLevel RiskLevel { get; set; }
        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
        public decimal ProbabilityScore { get; set; }

        public string? ProgressionEstimate { get; set; }
        public string? ShapValues { get; set; }
        public string? AiSummary { get; set; }

        public string? Stage { get; set; }

        public string? Symptoms { get; set; }

        public string? ActionPlan { get; set; }

        public string? NextSteps { get; set; }

        public string? Trend { get; set; }
        public int? ReviewedBy { get; set; }
        public DateTime? ReviewTimestamp { get; set; }

        public Patient Patient { get; set; } = null!;
        public LabReport LabReport { get; set; } = null!;
        public RetinalAnalysis? RetinalAnalysis { get; set; }
        public Doctor? ReviewedByDoctor { get; set; }

        public ICollection<MonitoringHistory> MonitoringHistories { get; set; }
      = new List<MonitoringHistory>();
    }
}