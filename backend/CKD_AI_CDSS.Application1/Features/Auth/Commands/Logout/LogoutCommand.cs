using MediatR;

namespace CKD_AI_CDSS.Application.Features.Auth.Commands.Logout;

public class LogoutCommand : IRequest<bool>
{
    public string RefreshToken { get; set; } = default!;
}