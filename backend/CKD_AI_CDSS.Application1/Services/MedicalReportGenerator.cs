using CKD_AI_CDSS.Domain.Entites;
using CKD_AI_CDSS.Domain.Enums;

namespace CKD_AI_CDSS.Application1.Services;

public class MedicalReportGenerator
{
    public MedicalAiReport Generate(
        RiskLevel risk)
    {
        if (risk == RiskLevel.High)
        {
            return new MedicalAiReport
            {
                Summary = "Your kidney function is significantly reduced. Immediate medical follow-up is recommended.",

                Stage = "Stage 3B",

                Trend = "WORSENING",

                Symptoms = new()
                {
                    "Fatigue",
                    "Swelling in feet",
                    "Poor appetite",
                    "High blood pressure"
                },

                ActionPlan = new()
                {
                    "Reduce salt intake.",
                    "Drink water as advised by your physician.",
                    "Avoid pain killers unless prescribed.",
                    "Monitor blood pressure daily.",
                    "Visit a nephrologist within two weeks."
                },

                NextSteps = new()
                {
                    "Repeat kidney function tests in 2 weeks.",
                    "Schedule nephrologist appointment.",
                    "Continue prescribed medications."
                }
            };
        }

        if (risk == RiskLevel.Medium)
        {
            return new MedicalAiReport
            {
                Summary = "Your kidney function shows moderate impairment. Regular monitoring is recommended.",

                Stage = "Stage 3A",

                Trend = "STABLE",

                Symptoms = new()
                {
                    "Mild fatigue",
                    "Occasional swelling"
                },

                ActionPlan = new()
                {
                    "Reduce salt intake.",
                    "Exercise regularly.",
                    "Monitor blood pressure.",
                    "Follow your prescribed medication."
                },

                NextSteps = new()
                {
                    "Repeat kidney tests after one month.",
                    "Schedule a follow-up appointment."
                }
            };
        }

        // Low Risk
        return new MedicalAiReport
        {
            Summary = "Your kidney function is currently stable. Keep following a healthy lifestyle.",

            Stage = "Stage 1",

            Trend = "IMPROVING",

            Symptoms = new()
            {
                "No significant symptoms"
            },

            ActionPlan = new()
            {
                "Maintain a healthy diet.",
                "Exercise regularly.",
                "Drink enough water.",
                "Continue periodic checkups."
            },

            NextSteps = new()
            {
                "Routine kidney function test after 6 months."
            }
        };
    }
}