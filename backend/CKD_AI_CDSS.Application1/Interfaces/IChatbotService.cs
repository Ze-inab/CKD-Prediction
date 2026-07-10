using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace CKD_AI_CDSS.Application.Features.Chatbot.Services
{
    public interface IChatbotService
    {
        Task<string> GenerateResponseAsync(int patientId, string message);
    }
}
