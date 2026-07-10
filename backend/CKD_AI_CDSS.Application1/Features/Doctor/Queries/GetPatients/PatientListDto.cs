using CKD_AI_CDSS.Domain.Enums;

public class PatientListDto
{
    public int Id { get; set; }

    public string Name { get; set; } = string.Empty;

    public int? Age { get; set; }

    public string Gender { get; set; } = string.Empty;

    public decimal? Egfr { get; set; }

    public decimal? Creatinine { get; set; }

    public string Stage { get; set; } = string.Empty;

    public string RiskLevel { get; set; } = string.Empty;
}