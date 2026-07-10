namespace CKD_AI_CDSS.Application1.Services;

public class MedicalAiReport
{
    public string Summary { get; set; } = "";

    public string Stage { get; set; } = "";

    public string Trend { get; set; } = "";

    public List<string> Symptoms { get; set; } = new();

    public List<string> ActionPlan { get; set; } = new();

    public List<string> NextSteps { get; set; } = new();
}