using CKD_AI_CDSS.Application.Features.Auth.Commands.Login;
using CKD_AI_CDSS.Application.Features.Auth.Responses;
using CKD_AI_CDSS.Application.Interfaces;
using CKD_AI_CDSS.Domain.Entites;
using MediatR;
using Microsoft.EntityFrameworkCore;

public class LoginCommandHandler : IRequestHandler<LoginCommand, AuthResponse>
{
    private readonly IApplicationDbContext _context;
    private readonly IPasswordHasher _hasher;
    private readonly IJwtTokenGenerator _jwt;
    private readonly IRefreshTokenGenerator _refresh;

    public LoginCommandHandler(
        IApplicationDbContext context,
        IPasswordHasher hasher,
        IJwtTokenGenerator jwt,
        IRefreshTokenGenerator refresh)
    {
        _context = context;
        _hasher = hasher;
        _jwt = jwt;
        _refresh = refresh;
    }

    public async Task<AuthResponse> Handle(
        LoginCommand request,
        CancellationToken cancellationToken)
    {
        var user = await _context.Users
            .FirstOrDefaultAsync(x => x.Email == request.Email, cancellationToken);

        if (user == null)
            throw new Exception("Invalid credentials");

        if (!user.IsActive)
            throw new Exception("Account inactive");

        if (user.LockoutEnd != null &&
            user.LockoutEnd > DateTime.UtcNow)
            throw new Exception("Account locked");

        if (!_hasher.VerifyPassword(request.Password, user.PasswordHash))
        {
            user.FailedLoginAttempts++;

            if (user.FailedLoginAttempts >= 5)
            {
                user.LockoutEnd = DateTime.UtcNow.AddMinutes(15);
                user.FailedLoginAttempts = 0;
            }

            await _context.SaveChangesAsync(cancellationToken);

            throw new Exception("Invalid credentials");
        }

        user.FailedLoginAttempts = 0;
        user.LockoutEnd = null;

        var token = _jwt.GenerateToken(user);
        var refresh = _refresh.Generate();

        await _context.RefreshTokens.AddAsync(
            new RefreshToken
            {
                Token = refresh,
                UserId = user.Id,
                ExpiresAt = DateTime.UtcNow.AddDays(7)
            },
            cancellationToken);

        // ================= Audit Log =================

        await _context.AuditLogs.AddAsync(
            new AuditLog
            {
                UserId = user.Id,
                Action = "Login",
                Details = "User logged in",
                Timestamp = DateTime.UtcNow
            },
            cancellationToken);

        await _context.SaveChangesAsync(cancellationToken);

        return new AuthResponse
        {
            UserId = user.Id,
            Name = user.Name,
            Email = user.Email,
            Role = user.Role.ToString(),
            Token = token,
            RefreshToken = refresh
        };
    }
}