using CKD_AI_CDSS.Application.Features.Auth.Commands.Register;
using CKD_AI_CDSS.Application.Features.Auth.Responses;
using CKD_AI_CDSS.Application.Interfaces;
using CKD_AI_CDSS.Domain.Entites;
using CKD_AI_CDSS.Domain.Enums;
using MediatR;
using Microsoft.EntityFrameworkCore;

public class RegisterCommandHandler : IRequestHandler<RegisterCommand, AuthResponse>
{
    private readonly IApplicationDbContext _context;
    private readonly IPasswordHasher _hasher;
    private readonly IJwtTokenGenerator _jwt;
    private readonly IRefreshTokenGenerator _refresh;

    public RegisterCommandHandler(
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
        RegisterCommand request,
        CancellationToken cancellationToken)
    {
        var exists = await _context.Users
            .AnyAsync(x => x.Email == request.Email, cancellationToken);

        if (exists)
            throw new Exception("Email already exists");

        // ================= FIX ROLE =================
        var role = request.Role == 0
            ? UserRole.Patient
            : request.Role;

        // ================= CREATE USER =================
        var user = new User
        {
            Name = request.Name,
            Email = request.Email,
            PasswordHash = _hasher.HashPassword(request.Password),
            Role = role,
            IsActive = true
        };

        await _context.Users.AddAsync(user, cancellationToken);
        await _context.SaveChangesAsync(cancellationToken);

        // ================= CREATE PROFILE =================

        if (user.Role == UserRole.Doctor)
        {
            await _context.Doctors.AddAsync(
                new Doctor
                {
                    UserId = user.Id,
                    Specialization = request.Specialization,
                    ClinicName = request.ClinicName
                },
                cancellationToken);
        }
        else if (user.Role == UserRole.Patient)
        {
            await _context.Patients.AddAsync(
                new Patient
                {
                    UserId = user.Id
                },
                cancellationToken);
        }

        await _context.SaveChangesAsync(cancellationToken);

        // ================= TOKENS =================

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

        // ================= AUDIT LOG =================

        await _context.AuditLogs.AddAsync(
            new AuditLog
            {
                UserId = user.Id,
                Action = "Register",
                Details = $"New {user.Role} account created",
                Timestamp = DateTime.UtcNow
            },
            cancellationToken);

        await _context.SaveChangesAsync(cancellationToken);

        // ================= RESPONSE =================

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