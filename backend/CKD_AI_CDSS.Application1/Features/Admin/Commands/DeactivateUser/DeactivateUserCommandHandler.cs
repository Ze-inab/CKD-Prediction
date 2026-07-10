using CKD_AI_CDSS.Application.Interfaces;
using CKD_AI_CDSS.Domain.Entites;
using MediatR;

namespace CKD_AI_CDSS.Application.Features.Admin.Commands.DeactivateUser;

public class DeactivateUserCommandHandler
    : IRequestHandler<DeactivateUserCommand, bool>
{
    private readonly IUserRepository _userRepository;
    private readonly IApplicationDbContext _context;

    public DeactivateUserCommandHandler(
        IUserRepository userRepository,
        IApplicationDbContext context)
    {
        _userRepository = userRepository;
        _context = context;
    }
    public async Task<bool> Handle(
    DeactivateUserCommand request,
    CancellationToken cancellationToken)
    {
        var result = await _userRepository.DeactivateUserAsync(
            request.UserId,
            cancellationToken);

        if (result)
        {
            await _context.AuditLogs.AddAsync(
                new AuditLog
                {
                    UserId = request.UserId,
                    Action = "Admin Action",
                    Details = "User Deactivated",
                    Timestamp = DateTime.UtcNow
                },
                cancellationToken);

            await _context.SaveChangesAsync(cancellationToken);
        }

        return result;
    }
}