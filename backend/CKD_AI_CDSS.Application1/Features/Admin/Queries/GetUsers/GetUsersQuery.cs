using MediatR;

namespace CKD_AI_CDSS.Application.Features.Admin.Queries.GetUsers;

public record GetUsersQuery(string? Search)
    : IRequest<List<UserResponse>>;