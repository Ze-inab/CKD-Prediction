using CKD_AI_CDSS.Application.Features.Auth.Responses;
using CKD_AI_CDSS.Domain.Enums;
using MediatR;
namespace CKD_AI_CDSS.Application.Features.Auth.Commands.Register
{
    public class RegisterCommand : IRequest<AuthResponse>
    {
        public string Name { get; set; } = default!;
        public string Email { get; set; } = default!;
        public string Password { get; set; } = default!;
        public UserRole Role { get; set; }  // PATIENT / DOCTOR

        public string? Specialization { get; set; }
        public string? ClinicName { get; set; }
    }
}
