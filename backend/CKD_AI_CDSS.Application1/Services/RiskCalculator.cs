using CKD_AI_CDSS.Domain.Enums;

namespace CKD_AI_CDSS.Application1.Services;

/// <summary>
/// Result of a risk calculation. HasSufficientData is false when we genuinely
/// cannot compute a score (e.g. eGFR was never extracted for this report) —
/// in that case Score/Level are placeholders and must NOT be persisted or
/// displayed as if they were real results.
/// </summary>
public record RiskCalculationResult(double Score, RiskLevel Level, bool HasSufficientData);

public interface IRiskCalculator
{
    RiskCalculationResult Calculate(double? egfr, double? creatinine);
}

/// <summary>
/// Interim clinical-rule-based risk calculator, standing in for the
/// "Run AI Prediction" pipeline step. If a real ML prediction service
/// exists elsewhere in the solution (something producing ProgressionEstimate
/// / ShapValues on the Prediction entity), that service should be injected
/// and used instead of / alongside this one.
/// </summary>
public class RiskCalculator : IRiskCalculator
{
    public RiskCalculationResult Calculate(double? egfr, double? creatinine)
    {
        if (egfr == null)
        {
            // We cannot honestly compute a risk score without an eGFR value.
            // This should only happen if lab-value extraction hasn't
            // produced a value yet for this report — do not fabricate one.
            return new RiskCalculationResult(0, RiskLevel.Low, HasSufficientData: false);
        }

        // KDIGO-style eGFR banding, mapped to a 0-100 risk score.
        double score = egfr.Value switch
        {
            >= 90 => 10,
            >= 60 => 25,
            >= 45 => 45,
            >= 30 => 65,
            >= 15 => 85,
            _ => 95
        };

        // Elevated creatinine nudges the score up when available. It never
        // lowers it — a "normal" creatinine alone shouldn't override a low
        // eGFR reading, which is the more reliable single indicator.
        if (creatinine.HasValue && creatinine.Value > 1.3)
        {
            score = Math.Min(100, score + 5);
        }

        RiskLevel level = score >= 65
            ? RiskLevel.High
            : score >= 40
                ? RiskLevel.Medium
                : RiskLevel.Low;

        return new RiskCalculationResult(score, level, HasSufficientData: true);
    }
}