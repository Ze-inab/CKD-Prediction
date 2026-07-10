using CKD_AI_CDSS.Application.Features.Admin.Commands.UpdateUser;
using CKD_AI_CDSS.Application.Features.Admin.Queries.GetUsers;

namespace CKD_AI_CDSS.Application.Interfaces
{
    public interface IUserRepository
    {
        Task<List<UserResponse>> GetUsersAsync(
            string? search,
            CancellationToken cancellationToken);

        Task<bool> UpdateUserAsync(
            UpdateUserCommand command,
            CancellationToken cancellationToken);

        Task<bool> ActivateUserAsync(
            int userId,
            CancellationToken cancellationToken);

        Task<bool> DeactivateUserAsync(
            int userId,
            CancellationToken cancellationToken);
    }
}