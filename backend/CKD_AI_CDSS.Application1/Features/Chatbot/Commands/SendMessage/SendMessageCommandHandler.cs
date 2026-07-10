using CKD_AI_CDSS.Application.Features.Chatbot.Services;
using MediatR;

namespace CKD_AI_CDSS.Application.Features.Chatbot.Commands.SendMessage
{
    public class SendMessageCommandHandler
        : IRequestHandler<SendMessageCommand, ChatbotResponse>
    {
        private readonly IChatbotService _chatbotService;

        public SendMessageCommandHandler(IChatbotService chatbotService)
        {
            _chatbotService = chatbotService;
        }

        public async Task<ChatbotResponse> Handle(
            SendMessageCommand request,
            CancellationToken cancellationToken)
        {
            var response = await _chatbotService.GenerateResponseAsync(
                request.PatientId,
                request.Message);

            return new ChatbotResponse
            {
                Response = response,
                Type = "Advice"
            };
        }
    }
}