using FluentValidation;

namespace CKD_AI_CDSS.Application.Features.Doctor.Commands.UploadRetinalImage;

public class UploadRetinalImageCommandValidator
    : AbstractValidator<UploadRetinalImageCommand>
{
    public UploadRetinalImageCommandValidator()
    {
        RuleFor(x => x.PatientId)
            .GreaterThan(0);

        RuleFor(x => x.File)
            .NotNull()
            .WithMessage("Image is required");
    }
}