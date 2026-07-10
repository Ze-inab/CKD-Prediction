public class PatientSearchResponse
{
    public int PatientId { get; set; }

    public string Name { get; set; } = string.Empty;

    public int? Age { get; set; }

    public string Gender { get; set; } = string.Empty;

    public string LatestRiskLevel { get; set; } = string.Empty;

    public DateTime? LastPredictionDate { get; set; }

    public decimal? Egfr { get; set; }

    public decimal? Creatinine { get; set; }

    public string Stage { get; set; } = string.Empty;
}