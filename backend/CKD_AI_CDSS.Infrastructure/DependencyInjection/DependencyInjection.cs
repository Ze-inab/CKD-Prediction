using CKD_AI_CDSS.Application.Features.Chatbot.Services;
using CKD_AI_CDSS.Application.Interfaces;
using CKD_AI_CDSS.Application.Services;
using CKD_AI_CDSS.Application1.Interfaces;
using CKD_AI_CDSS.Infrastructure.Auth;
using CKD_AI_CDSS.Infrastructure.Authentication;
using CKD_AI_CDSS.Infrastructure.Persistence;
using CKD_AI_CDSS.Infrastructure.Repositories;
using CKD_AI_CDSS.Infrastructure.Services;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace CKD_AI_CDSS.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddInfrastructure(
        this IServiceCollection services,
        IConfiguration configuration)
    {
        var connectionString = configuration.GetConnectionString("DefaultConnection");

        if (string.IsNullOrWhiteSpace(connectionString))
        {
            throw new InvalidOperationException(
                "DefaultConnection is missing from appsettings.json");
        }

        services.AddDbContext<ApplicationDbContext>(options =>
            options.UseSqlServer(
                connectionString,
                sqlOptions => sqlOptions.EnableRetryOnFailure()));

        services.AddScoped<IApplicationDbContext>(
            provider => provider.GetRequiredService<ApplicationDbContext>());

        services.AddScoped<IPasswordHasher, PasswordHasher>();
        services.AddScoped<IRefreshTokenGenerator, RefreshTokenGenerator>();
        services.AddScoped<IJwtTokenGenerator, JwtTokenGenerator>();
        services.AddScoped<PredictionEngineService>();
        services.AddScoped<IUserRepository, UserRepository>();
        services.AddScoped<IPatientRepository, PatientRepository>();
        services.AddScoped<IPredictionRepository, PredictionRepository>();
        services.AddScoped<ILabReportRepository, LabReportRepository>();
        services.AddScoped<IMonitoringRepository, MonitoringRepository>();
        services.AddScoped<IRetinalImageRepository, RetinalImageRepository>();
        services.AddScoped<IAuditLogRepository, AuditLogRepository>();
        services.AddScoped<IChatbotService, ChatbotService>();
        services.AddHttpClient<IAiPredictionService, AiPredictionService>(client =>
        {
            client.Timeout = TimeSpan.FromMinutes(2);
        });
        services.AddScoped<ISystemMetricsRepository, SystemMetricsRepository>();

        return services;
    }
}