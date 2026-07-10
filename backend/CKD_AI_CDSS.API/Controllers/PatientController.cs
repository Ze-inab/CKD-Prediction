using CKD_AI_CDSS.Application.Features.AI.Commands;
using CKD_AI_CDSS.Application.Features.Patient.Commands.UpdateProfile;
using CKD_AI_CDSS.Application.Features.Patient.Commands.UploadLabReport;
using CKD_AI_CDSS.Application.Features.Patient.Queries.GetLabReports;
using CKD_AI_CDSS.Application.Features.Patient.Queries.GetLatestPrediction;
using CKD_AI_CDSS.Application.Features.Patient.Queries.GetMonitoringHistory;
using CKD_AI_CDSS.Application.Features.Patient.Queries.GetProfile;
using CKD_AI_CDSS.Application.Interfaces;
using CKD_AI_CDSS.Application1.Features.Patient.Queries.GetLabReportDetails;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace CKD_AI_CDSS.API.Controllers;

[ApiController]
[Route("api/v1/patient")]
[Authorize]
public class PatientController : ControllerBase
{
    private readonly IMediator _mediator;
    private readonly IApplicationDbContext _context;

    public PatientController(IMediator mediator, IApplicationDbContext context)
    {
        _mediator = mediator;
        _context = context;
    }

    private int GetUserId()
    {
        return int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
    }

    // ================= PROFILE =================

    [HttpGet("profile")]
    public async Task<IActionResult> GetProfile()
    {
        var result = await _mediator.Send(
            new GetPatientProfileQuery(GetUserId()));

        return Ok(result);
    }

    [HttpPut("profile")]
    public async Task<IActionResult> UpdateProfile(
        [FromBody] UpdatePatientProfileCommand command)
    {
        command.UserId = GetUserId();
        var result = await _mediator.Send(command);

        return Ok(result);
    }

    // ================= LAB REPORT =================

    [HttpPost("lab-report")]
    public async Task<IActionResult> UploadLabReport(
     [FromForm] UploadLabReportCommand command)
    {
        command.UserId = GetUserId();

        var labReportId = await _mediator.Send(command);

        // 🚀 AI TRIGGER
        var aiResult = await _mediator.Send(
            new RecalculatePatientAICommand(GetUserId()));

        return Ok(new
        {
            LabReportId = labReportId,
            AI = aiResult
        });
    }

    [HttpGet("lab-reports")]
    public async Task<IActionResult> GetLabReports()
    {
        var patientId = await _context.Patients
            .Where(x => x.UserId == GetUserId())
            .Select(x => x.Id)
            .FirstOrDefaultAsync();

        var result = await _mediator.Send(
            new GetLabReportsQuery(patientId));

        return Ok(result);
    }

    [HttpGet("lab-report/{id}/download")]
    public async Task<IActionResult> Download(int id)
    {
        var report = await _context.LabReports.FindAsync(id);

        if (report == null)
            return NotFound();

        var bytes = await System.IO.File.ReadAllBytesAsync(report.FilePath);

        return File(bytes, "application/octet-stream",
            Path.GetFileName(report.FilePath));
    }

    // ================= PREDICTION =================

    [HttpGet("prediction/latest")]
    public async Task<IActionResult> GetLatestPrediction()
    {
        var result = await _mediator.Send(
            new GetLatestPredictionQuery(GetUserId()));

        return Ok(result);
    }
    [HttpGet("lab-reports/{id}")]
    public async Task<IActionResult> GetLabReportDetails(int id)
    {
        var details = await _mediator.Send(
            new GetLabReportDetailsQuery(id));

        if (details == null)
            return NotFound();

        return Ok(new
        {
            report = new
            {
                details.Id,
                details.CreatedAt,
                details.FilePath,
                details.Status,
                details.Egfr,
                details.Creatinine
            },

            ai = new
            {
                details.RiskScore,
                details.RiskLevel,
                details.Stage,
                details.Trend,
                details.Summary,
                details.Symptoms,
                details.ActionPlan,
                details.NextSteps,
                details.ProgressionEstimate,
                details.ShapValues
            }
        });
    }

    // ================= MONITORING =================

    [HttpGet("monitoring-history")]
    public async Task<IActionResult> GetMonitoringHistory()
    {
        var result = await _mediator.Send(
            new GetMonitoringHistoryQuery(GetUserId()));

        return Ok(result);
    }
}