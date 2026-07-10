public class AIClinicalDashboardDto
{
    public PatientStateDto PatientState { get; set; } = new();
    public List<string> AIInsights { get; set; } = new();
    public List<string> Recommendations { get; set; } = new();
    public ChartDto Charts { get; set; } = new();
    public UIHintsDto UIHints { get; set; } = new();
}

public class PatientStateDto
{
    public int Stage { get; set; }
    public string Risk { get; set; } = "";
    public string Trend { get; set; } = "";
}

public class ChartDto
{
    public List<double> EgfrTrend { get; set; } = new();
    public List<double> CreatinineTrend { get; set; } = new();
}

public class UIHintsDto
{
    public string SeverityColor { get; set; } = "";
    public bool ShowAlertBanner { get; set; }
}