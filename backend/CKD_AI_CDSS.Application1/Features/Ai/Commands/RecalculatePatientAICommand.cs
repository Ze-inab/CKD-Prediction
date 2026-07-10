//using CKD_AI_CDSS.Application.Features.AI.DTOs;
using MediatR;

namespace CKD_AI_CDSS.Application.Features.AI.Commands;

public record RecalculatePatientAICommand(int UserId)
    : IRequest<AIClinicalDashboardDto>;