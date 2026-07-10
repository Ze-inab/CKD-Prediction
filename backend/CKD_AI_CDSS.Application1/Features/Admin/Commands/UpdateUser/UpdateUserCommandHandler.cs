using CKD_AI_CDSS.Application.Interfaces;
using MediatR;

namespace CKD_AI_CDSS.Application.Features.Admin.Commands.UpdateUser;

public class UpdateUserCommandHandler
    : IRequestHandler<UpdateUserCommand, bool>
{
    private readonly IUserRepository _userRepository;

    public UpdateUserCommandHandler(
        IUserRepository userRepository)
        => _userRepository = userRepository;

    public async Task<bool> Handle(
        UpdateUserCommand request,
        CancellationToken cancellationToken)
    {
        return await _userRepository.UpdateUserAsync(
            request,
            cancellationToken);
    }
}