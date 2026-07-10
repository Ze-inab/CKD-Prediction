using CKD_AI_CDSS.Application.Features.Auth.Responses;
using CKD_AI_CDSS.Application.Interfaces;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace CKD_AI_CDSS.Application.Features.Auth.Commands.RefreshToken;

public class RefreshTokenHandler
    : IRequestHandler<RefreshTokenCommand, AuthResponse>
{
    private readonly IApplicationDbContext _context;
    private readonly IJwtTokenGenerator _jwt;

    public RefreshTokenHandler(
        IApplicationDbContext context,
        IJwtTokenGenerator jwt)
    {
        _context = context;
        _jwt = jwt;
    }

    public async Task<AuthResponse> Handle(
        RefreshTokenCommand request,
        CancellationToken cancellationToken)
    {
        var refreshToken =
            await _context.RefreshTokens
            .Include(x => x.User)
            .FirstOrDefaultAsync(
                x => x.Token == request.Token,
                cancellationToken);

        if (refreshToken is null)
            throw new Exception("Invalid refresh token");

        if (refreshToken.IsRevoked)
            throw new Exception("Refresh token revoked");

        if (refreshToken.ExpiresAt < DateTime.UtcNow)
            throw new Exception("Refresh token expired");

        var accessToken =
            _jwt.GenerateToken(refreshToken.User);

        return new AuthResponse
        {
            UserId = refreshToken.User.Id,
            Token = accessToken,
            RefreshToken = refreshToken.Token,
            Email = refreshToken.User.Email,
            Name = refreshToken.User.Name,
            Role = refreshToken.User.Role.ToString()
        };
    }
}