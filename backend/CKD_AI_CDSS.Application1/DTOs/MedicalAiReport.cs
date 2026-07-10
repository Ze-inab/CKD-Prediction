namespace CKD_AI_CDSS.Application.Services;

public class MedicalAiReport
{
    public string Summary { get; set; } = "";

    public string Stage { get; set; } = "";

    public string Trend { get; set; } = "";

    public List<string> Symptoms { get; set; } = [];

    public List<string> ActionPlan { get; set; } = [];

    public List<string> NextSteps { get; set; } = [];
}