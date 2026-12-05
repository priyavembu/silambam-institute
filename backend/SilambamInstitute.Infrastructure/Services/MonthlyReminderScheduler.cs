using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using SilambamInstitute.Application.Interfaces;
using SilambamInstitute.Domain.Entities;
using SilambamInstitute.Infrastructure.Data;

namespace SilambamInstitute.Infrastructure.Services;

/// <summary>
/// Background service that runs every day at 9:00 AM IST.
/// If today == ReminderDayOfMonth AND AutoReminderEnabled == true,
/// it sends WhatsApp + Email fee reminders to all students who haven't paid.
/// Safe: does nothing if not configured.
/// </summary>
public class MonthlyReminderScheduler : BackgroundService
{
    private readonly IServiceScopeFactory _scopeFactory;
    private readonly ILogger<MonthlyReminderScheduler> _logger;

    public MonthlyReminderScheduler(IServiceScopeFactory scopeFactory, ILogger<MonthlyReminderScheduler> logger)
    {
        _scopeFactory = scopeFactory;
        _logger = logger;
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        _logger.LogInformation("Monthly Fee Reminder Scheduler started.");

        while (!stoppingToken.IsCancellationRequested)
        {
            // Calculate time until next 9:00 AM IST
            var istNow = TimeZoneInfo.ConvertTimeFromUtc(
                DateTime.UtcNow,
                TimeZoneInfo.FindSystemTimeZoneById("Asia/Kolkata")
            );

            // Run at 9:00 AM IST every day
            var nextRun = istNow.Date.AddHours(9);
            if (istNow >= nextRun)
                nextRun = nextRun.AddDays(1);

            var delay = nextRun - istNow;
            _logger.LogInformation("Next reminder check scheduled at {NextRun} IST (in {H}h {M}m)",
                nextRun, (int)delay.TotalHours, delay.Minutes);

            try
            {
                await Task.Delay(delay, stoppingToken);
            }
            catch (OperationCanceledException)
            {
                break;
            }

            await TryRunRemindersAsync(stoppingToken);
        }

        _logger.LogInformation("Monthly Fee Reminder Scheduler stopped.");
    }

    private async Task TryRunRemindersAsync(CancellationToken cancellationToken)
    {
        try
        {
            using var scope = _scopeFactory.CreateScope();
            var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
            var whatsApp = scope.ServiceProvider.GetRequiredService<IWhatsAppService>();
            var email = scope.ServiceProvider.GetRequiredService<EmailService>();

            var settings = await db.InstituteSettings.FirstOrDefaultAsync(cancellationToken)
                           ?? new InstituteSetting();

            if (!settings.AutoReminderEnabled)
            {
                _logger.LogInformation("Auto-reminder is disabled in settings. Skipping today.");
                return;
            }

            var istNow = TimeZoneInfo.ConvertTimeFromUtc(DateTime.UtcNow,
                TimeZoneInfo.FindSystemTimeZoneById("India Standard Time"));

            if (istNow.Day != settings.ReminderDayOfMonth)
            {
                _logger.LogInformation(
                    "Today is {Day}, reminder day is {ReminderDay}. No action today.",
                    istNow.Day, settings.ReminderDayOfMonth);
                return;
            }

            _logger.LogInformation(
                "🔔 Today is day {Day} — sending monthly fee reminders...", istNow.Day);

            // Send WhatsApp bulk reminders
            var waResult = await whatsApp.SendBulkFeeRemindersAsync();
            _logger.LogInformation(
                "WhatsApp reminders: sent={S}, failed={F}, mode={Mode}",
                waResult.TotalSent, waResult.TotalFailed,
                waResult.WasSimulated ? "simulation" : "live");

            // Send Email bulk reminders
            var (emailSent, emailFailed, emailSkipped, simulated) = await email.SendBulkFeeRemindersAsync();
            _logger.LogInformation(
                "Email reminders: sent={S}, failed={F}, skipped(paid)={K}, mode={Mode}",
                emailSent, emailFailed, emailSkipped, simulated ? "simulation" : "live");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error during monthly reminder run: {Message}", ex.Message);
        }
    }
}
