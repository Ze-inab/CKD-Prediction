using CKD_AI_CDSS.Application.Interfaces;
using CKD_AI_CDSS.Domain.Entites;
using CKD_AI_CDSS.Domain.Enums;
using Microsoft.EntityFrameworkCore;

namespace CKD_AI_CDSS.Application.Features.Chatbot.Services
{
    public class ChatbotService : IChatbotService
    {
        private readonly IApplicationDbContext _context;

        public ChatbotService(IApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<string> GenerateResponseAsync(int patientId, string message)
        {
            message = message.ToLower();

            var labReport = await _context.LabReports
                .Where(x => x.PatientId == patientId)
                .OrderByDescending(x => x.CreatedAt)
                .FirstOrDefaultAsync();

            var prediction = await _context.Predictions
                .Where(x => x.PatientId == patientId)
                .OrderByDescending(x => x.CreatedAt)
                .FirstOrDefaultAsync();

            string response;

            if (labReport == null)
            {
                response = "Please upload your lab report first.";
            }
            else if (prediction != null &&
                     prediction.RiskLevel == RiskLevel.High)
            {
                response = "High CKD risk detected. Please consult your doctor immediately.";
            }
            else if (prediction != null &&
                     prediction.ProbabilityScore >= 0.8m)
            {
                response = "Your risk score is elevated. Please schedule a medical follow-up.";
            }
            else if (labReport.Egfr.HasValue &&
                     labReport.Egfr.Value < 60)
            {
                response = "Your kidney function appears reduced. Reduce salt intake, stay hydrated, and avoid excessive painkiller use.";
            }
            else if (labReport.Creatinine.HasValue &&
                     labReport.Creatinine.Value > 1.2m)
            {
                response = "Your creatinine level is elevated. Follow a healthy diet and consult your physician.";
            }
            else if (message.Contains("tired") ||
                     message.Contains("fatigue"))
            {
                response = "Fatigue may be associated with kidney disease. Ensure adequate rest and hydration and consult your doctor if symptoms persist.";
            }
            else if (message.Contains("water"))
            {
                response = "Adequate hydration is important for kidney health. Follow your doctor's recommendations regarding daily fluid intake.";
            }
            else if (message.Contains("painkiller"))
            {
                response = "Avoid unnecessary painkiller use, as some medications may negatively affect kidney function.";
            }
            else if (message.Contains("diet") ||
                     message.Contains("food"))
            {
                response = "Maintain a balanced diet with reduced salt intake and regular follow-up with your healthcare provider.";
            }
            else if (message.Contains("medicine") ||
                     message.Contains("medication"))
            {
                response = "Please consult your doctor before making any changes to your medications.";
            }
            else if (message.Contains("kidney failure") ||
                     message.Contains("diagnosis"))
            {
                response = "I cannot provide a diagnosis. Please consult a healthcare professional.";
            }
            else
            {
                response = "Your condition appears stable. Continue healthy lifestyle habits and attend regular medical checkups.";
            }

            await _context.ChatbotSessions.AddAsync(
                new ChatbotSession
                {
                    PatientId = patientId,
                    Message = message,
                    Response = response,
                    Timestamp = DateTime.UtcNow
                });

            await _context.SaveChangesAsync();

            return response;
        }
    }
}