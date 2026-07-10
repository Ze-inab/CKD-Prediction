using CKD_AI_CDSS.Application1.DTOs.AI;
using CKD_AI_CDSS.Application1.Interfaces;
using CKD_AI_CDSS.Domain.Entites;
using CKD_AI_CDSS.Domain.Enums;
using Microsoft.AspNetCore.Http;

namespace CKD_AI_CDSS.Application1.Services
{
    public class AiPredictionEngine : IPredictionEngine
    {
        private readonly IAiPredictionService _aiService;

        public AiPredictionEngine(IAiPredictionService aiService)
        {
            _aiService = aiService;
        }

        public async Task<(RiskLevel risk, decimal score)> PredictAsync(
            Patient patient,
            LabReport lab,
            IFormFile retinalImage)
        {
            var request = new PatientDataRequest
            {
                Age = patient.Age ?? 0,

                Sc = (double)(lab.Creatinine ?? 0),
                Bu = (double)(lab.Urea ?? 0),
                Hemo = (double)(lab.Hemoglobin ?? 0),
                Bgr = (double)(lab.Glucose ?? 0),
                Sod = (double)(lab.Sodium ?? 0),
                Pot = (double)(lab.Potassium ?? 0),

                Pcv = (double)(lab.PackedCellVolume ?? 0),
                Wbcc = (double)(lab.WhiteBloodCellCount ?? 0),
                Rbcc = (double)(lab.RedBloodCellCount ?? 0),

                Bp = (double)(lab.BloodPressure ?? 0),
                Sg = string.IsNullOrWhiteSpace(lab.SpecificGravity)
                      ? "1.020"
                    : lab.SpecificGravity,

                Al = ((int)(lab.Albumin ?? 0)).ToString(),

                Su = (lab.Sugar ?? 0).ToString(),

                Rbc = string.IsNullOrWhiteSpace(lab.RedBloodCells)
                    ? "normal"
                    : lab.RedBloodCells.ToLower(),

                Pc = string.IsNullOrWhiteSpace(lab.PusCell)
                    ? "normal"
                    : lab.PusCell.ToLower(),

                Pcc = string.IsNullOrWhiteSpace(lab.PusCellClumps)
                    ? "notpresent"
                    : lab.PusCellClumps.ToLower(),

                Ba = string.IsNullOrWhiteSpace(lab.Bacteria)
                    ? "notpresent"
                    : lab.Bacteria.ToLower(),

                Htn = lab.Hypertension == true ? "yes" : "no",
                Dm = lab.DiabetesMellitus == true ? "yes" : "no",
                Cad = lab.CoronaryArteryDisease == true ? "yes" : "no",

                Appet = string.IsNullOrWhiteSpace(lab.Appetite)
                    ? "good"
                    : lab.Appetite.ToLower(),

                Pe = lab.PedalEdema == true ? "yes" : "no",
                Ane = lab.Anemia == true ? "yes" : "no"
            };

            var result = await _aiService.PredictAsync(retinalImage, request);
            return
            (
                result.RiskLevel,
                result.Probability
            );
        }

        private RiskLevel MapRisk(string risk)
        {
            return risk.Trim().ToLower() switch
            {
                "low" => RiskLevel.Low,
                "medium" => RiskLevel.Medium,
                "high" => RiskLevel.High,

                "0" => RiskLevel.Low,
                "1" => RiskLevel.Medium,
                "2" => RiskLevel.High,

                _ => RiskLevel.Low
            };
        }
    }
}