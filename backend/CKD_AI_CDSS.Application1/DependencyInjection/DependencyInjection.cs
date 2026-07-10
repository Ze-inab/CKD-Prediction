using CKD_AI_CDSS.Application.Features.Prediction.Commands.CreatePrediction;
using CKD_AI_CDSS.Application.Interfaces;
using CKD_AI_CDSS.Application.Services;
using CKD_AI_CDSS.Application1.Services;
using FluentValidation;
using MediatR;
using Microsoft.Extensions.DependencyInjection;
using System.Reflection;

namespace CKD_AI_CDSS.Application.DependencyInjection;

public static class DependencyInjection
{
    public static IServiceCollection AddApplication(this IServiceCollection services)
    {
        services.AddMediatR(typeof(DependencyInjection).Assembly);
        services.AddScoped<MedicalReportGenerator>();
        services.AddValidatorsFromAssembly(Assembly.GetExecutingAssembly());
        services.AddScoped<ILabReportExtractionService, LabReportExtractionService>();
        services.AddScoped<IRiskCalculator, RiskCalculator>();
        services.AddScoped<IRetinalAIService, RetinalAIService>();
        services.AddScoped<PredictionEngineService>();
        return services;
    }
}