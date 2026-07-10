using CKD_AI_CDSS.Domain.Entites;
using CKD_AI_CDSS.Domain.Enums;

namespace CKD_AI_CDSS.Application.Services;

public class PredictionEngineService
{
    public (RiskLevel risk, decimal score) CalculateRisk(Patient patient)
    {
        decimal score = 0;

        // Age factor
        if (patient.Age.HasValue)
        {
            if (patient.Age > 60)
                score += 0.3m;
            else if (patient.Age > 40)
                score += 0.2m;
        }

        // BMI factor
        if (patient.BMI.HasValue)
        {
            if (patient.BMI > 30)
                score += 0.3m;
            else if (patient.BMI > 25)
                score += 0.2m;
        }

        // Medical history
        if (!string.IsNullOrEmpty(patient.MedicalHistory))
            score += 0.2m;

        // Symptoms
        if (!string.IsNullOrEmpty(patient.Symptoms))
            score += 0.2m;

        // Clamp score
        if (score > 1) score = 1;

        // Risk mapping
        RiskLevel risk =
            score < 0.3m ? RiskLevel.Low :
            score < 0.7m ? RiskLevel.Medium :
            RiskLevel.High;

        return (risk, score);
    }
}