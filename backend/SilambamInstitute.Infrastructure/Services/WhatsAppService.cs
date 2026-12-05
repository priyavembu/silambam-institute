using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using SilambamInstitute.Application.DTOs;
using SilambamInstitute.Application.Interfaces;
using SilambamInstitute.Domain.Entities;
using SilambamInstitute.Infrastructure.Data;

namespace SilambamInstitute.Infrastructure.Services;

public class WhatsAppService : IWhatsAppService
{
    private readonly AppDbContext _context;
    private readonly HttpClient _httpClient;
    private readonly ILogger<WhatsAppService> _logger;

    public WhatsAppService(AppDbContext context, HttpClient httpClient, ILogger<WhatsAppService> logger)
    {
        _context = context;
        _httpClient = httpClient;
        _logger = logger;
    }

    public async Task<WhatsAppResultDto> SendFeeReceiptNotificationAsync(int feePaymentId)
    {
        var payment = await _context.FeePayments
            .Include(f => f.Student)
            .FirstOrDefaultAsync(f => f.Id == feePaymentId);

        if (payment == null)
        {
            return new WhatsAppResultDto { Success = false, Message = "Fee payment record not found." };
        }

        var settings = await _context.InstituteSettings.FirstOrDefaultAsync() ?? new InstituteSetting();

        var messageText = $"Namaskaram {payment.Student.ParentName}! Fee payment of Rs. {payment.Amount:N0} for {payment.Student.FullName} ({payment.MonthFor} - {payment.FeeType}) received with thanks. Receipt No: {payment.ReceiptNumber}. - {settings.InstituteName}";

        return await SendNotificationInternalAsync(payment.Student.Phone, messageText, settings);
    }

    public async Task<WhatsAppResultDto> SendFeeReminderAsync(int studentId, string month, decimal? amount = null)
    {
        var student = await _context.Students.FirstOrDefaultAsync(s => s.Id == studentId);
        if (student == null)
        {
            return new WhatsAppResultDto { Success = false, Message = "Student not found." };
        }

        var settings = await _context.InstituteSettings.FirstOrDefaultAsync() ?? new InstituteSetting();
        var dueFee = (amount.HasValue && amount.Value > 0)
            ? amount.Value
            : (student.MonthlyFee > 0 ? student.MonthlyFee : (settings.DefaultMonthlyFee > 0 ? settings.DefaultMonthlyFee : 1200m));

        var messageText = $"Namaskaram {student.ParentName}! Friendly reminder: Silambam training fee of Rs. {dueFee:N0} for {student.FullName} ({month}) is due on {settings.FeeDueDay}th. Please pay at academy or via UPI. - {settings.InstituteName}";

        return await SendNotificationInternalAsync(student.Phone, messageText, settings);
    }


    public async Task<WhatsAppResultDto> SendCustomMessageAsync(int studentId, string message)
    {
        var student = await _context.Students.FirstOrDefaultAsync(s => s.Id == studentId);
        if (student == null)
        {
            return new WhatsAppResultDto { Success = false, Message = "Student not found." };
        }

        var settings = await _context.InstituteSettings.FirstOrDefaultAsync() ?? new InstituteSetting();
        return await SendNotificationInternalAsync(student.Phone, message, settings);
    }

    public async Task<BulkWhatsAppResultDto> SendBulkFeeRemindersAsync()
    {
        var settings = await _context.InstituteSettings.FirstOrDefaultAsync() ?? new InstituteSetting();

        var now = DateTime.UtcNow;
        var currentMonthStr = now.ToString("MMMM yyyy");
        var defaultFee = settings.DefaultMonthlyFee > 0 ? settings.DefaultMonthlyFee : 1200m;

        var activeStudents = await _context.Students
            .Include(s => s.FeePayments)
            .Where(s => s.Status == "Active")
            .ToListAsync();

        var pendingStudents = activeStudents.Where(s =>
            !s.FeePayments.Any(f =>
                f.FeeType == "Monthly Tuition" &&
                f.MonthFor.Equals(currentMonthStr, StringComparison.OrdinalIgnoreCase)
            )
        ).ToList();

        if (pendingStudents.Count == 0)
        {
            return new BulkWhatsAppResultDto
            {
                TotalPending = 0,
                TotalSent = 0,
                TotalFailed = 0,
                WasSimulated = !settings.WhatsAppEnabled || string.IsNullOrWhiteSpace(settings.WhatsAppPhoneNumberId),
                Message = $"All active students have already paid their fees for {currentMonthStr}. No reminders needed!"
            };
        }

        int sentCount = 0;
        int failedCount = 0;
        bool wasSimulated = false;

        foreach (var student in pendingStudents)
        {
            var studentFee = student.MonthlyFee > 0 ? student.MonthlyFee : defaultFee;
            var res = await SendFeeReminderAsync(student.Id, currentMonthStr, studentFee);

            if (res.Success)
            {
                sentCount++;
                if (res.WasSimulated) wasSimulated = true;
            }
            else
            {
                failedCount++;
            }
        }

        string modeNotice = wasSimulated
            ? "(Simulation Mode: API keys not set in Settings, messages safely logged to console)"
            : "(Live Mode: Delivered via Meta WhatsApp Cloud API)";

        return new BulkWhatsAppResultDto
        {
            TotalPending = pendingStudents.Count,
            TotalSent = sentCount,
            TotalFailed = failedCount,
            WasSimulated = wasSimulated,
            Message = $"Fee reminders sent to {sentCount} of {pendingStudents.Count} registered parent phone numbers for {currentMonthStr}. {modeNotice}"
        };
    }

    private async Task<WhatsAppResultDto> SendNotificationInternalAsync(string recipientPhone, string messageText, InstituteSetting settings)

    {
        var cleanPhone = CleanPhoneNumber(recipientPhone);

        // REQUIREMENT: Must stay inactive without credentials and must not break anything
        if (!settings.WhatsAppEnabled ||
            string.IsNullOrWhiteSpace(settings.WhatsAppPhoneNumberId) ||
            string.IsNullOrWhiteSpace(settings.WhatsAppAccessToken))
        {
            _logger.LogInformation(
                "WhatsApp Cloud API is inactive/unconfigured. Simulated dispatch to {Phone}: {Message}",
                cleanPhone, messageText);

            return new WhatsAppResultDto
            {
                Success = true,
                WasSimulated = true,
                Message = $"WhatsApp is in safe simulation mode (no API credentials). Message to {cleanPhone} recorded successfully."
            };
        }

        // Active Cloud API dispatch
        try
        {
            var url = $"https://graph.facebook.com/v19.0/{settings.WhatsAppPhoneNumberId}/messages";

            var payload = new
            {
                messaging_product = "whatsapp",
                recipient_type = "individual",
                to = cleanPhone,
                type = "text",
                text = new { preview_url = false, body = messageText }
            };

            var request = new HttpRequestMessage(HttpMethod.Post, url);
            request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", settings.WhatsAppAccessToken);
            request.Content = new StringContent(JsonSerializer.Serialize(payload), Encoding.UTF8, "application/json");

            var response = await _httpClient.SendAsync(request);
            var responseBody = await response.Content.ReadAsStringAsync();

            if (response.IsSuccessStatusCode)
            {
                _logger.LogInformation("WhatsApp message delivered successfully to {Phone}", cleanPhone);
                return new WhatsAppResultDto
                {
                    Success = true,
                    WasSimulated = false,
                    Message = $"WhatsApp message sent successfully to {cleanPhone}."
                };
            }
            else
            {
                _logger.LogWarning("WhatsApp Cloud API response {Status}: {Body}", response.StatusCode, responseBody);
                return new WhatsAppResultDto
                {
                    Success = false,
                    WasSimulated = false,
                    Message = $"Meta WhatsApp API returned: {response.StatusCode}."
                };
            }
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to send WhatsApp message via Meta Cloud API: {Message}", ex.Message);
            return new WhatsAppResultDto
            {
                Success = false,
                WasSimulated = false,
                Message = $"Could not contact WhatsApp Cloud API: {ex.Message}"
            };
        }
    }

    private static string CleanPhoneNumber(string phone)
    {
        if (string.IsNullOrWhiteSpace(phone)) return string.Empty;
        var digits = new string(phone.Where(char.IsDigit).ToArray());
        if (digits.Length == 10)
        {
            return "91" + digits; // Default India prefix
        }
        return digits;
    }
}
