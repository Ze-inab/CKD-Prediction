using CKD_AI_CDSS.Domain.Enums;
using MediatR;

namespace CKD_AI_CDSS.Application.Features.Admin.Commands.UpdateUser;

public record UpdateUserCommand(
    int UserId,
    string Name,
    string Email,
    UserRole Role)
    : IRequest<bool>;
