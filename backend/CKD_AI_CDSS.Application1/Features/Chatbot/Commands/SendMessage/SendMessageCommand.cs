using MediatR;

namespace CKD_AI_CDSS.Application.Features.Chatbot.Commands.SendMessage
{
    public class SendMessageCommand : IRequest<ChatbotResponse>
    {
        public int PatientId { get; set; }
        public string Message { get; set; } = string.Empty;
    }
}