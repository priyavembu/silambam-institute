using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SilambamInstitute.Application.Common;
using SilambamInstitute.Application.DTOs;
using SilambamInstitute.Application.Interfaces;
using SilambamInstitute.Infrastructure.Data;
using SilambamInstitute.Infrastructure.Services;

namespace SilambamInstitute.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class WhatsAppController : ControllerBase
{
    private readonly IWhatsAppService _whatsAppService;
    private readonly EmailService _emailService;
    private readonly AppDbContext _context;

    public WhatsAppController(IWhatsAppService whatsAppService, EmailService emailService, AppDbContext context)
    {
        _whatsAppService = whatsAppService;
        _emailService = emailService;
        _context = context;
    }

    [HttpPost("send-receipt/{feePaymentId}")]
    public async Task<ActionResult<ApiResponse<WhatsAppResultDto>>> SendFeeReceipt(int feePaymentId)
    {
        var result = await _whatsAppService.SendFeeReceiptNotificationAsync(feePaymentId);
        var emailSent = await _emailService.SendFeeReceiptAsync(feePaymentId);

        var payment = await _context.FeePayments.FindAsync(feePaymentId);
        if (payment != null && (result.Success || emailSent))
        {
            payment.ReceiptSent = true;
            payment.ReceiptSentAt = DateTime.UtcNow;
            payment.ReceiptSentStatus = (!result.WasSimulated || emailSent)
                ? (!result.WasSimulated && emailSent ? "Live (WhatsApp + Email)"
                    : !result.WasSimulated ? "Live (WhatsApp)"
                    : "Live (Email)")
                : "Simulated (Test Mode)";
            await _context.SaveChangesAsync();
        }

        return Ok(ApiResponse<WhatsAppResultDto>.Ok(result, result.Message));
    }

    [HttpPost("mark-receipt-sent/{feePaymentId}")]
    public async Task<ActionResult<ApiResponse<bool>>> MarkReceiptSent(int feePaymentId, [FromQuery] string via = "Live (WhatsApp Web)")
    {
        var payment = await _context.FeePayments.FindAsync(feePaymentId);
        if (payment == null)
        {
            return NotFound(ApiResponse<bool>.Fail("Fee payment not found."));
        }

        payment.ReceiptSent = true;
        payment.ReceiptSentAt = DateTime.UtcNow;
        payment.ReceiptSentStatus = via;
        await _context.SaveChangesAsync();

        return Ok(ApiResponse<bool>.Ok(true, $"Receipt marked as {via}."));
    }

    [HttpPost("send-reminder")]
    public async Task<ActionResult<ApiResponse<WhatsAppResultDto>>> SendFeeReminder([FromBody] SendWhatsAppNotificationDto request)
    {
        var result = await _whatsAppService.SendFeeReminderAsync(request.StudentId, "Current Month", null);
        await _emailService.SendFeeReminderAsync(request.StudentId, DateTime.Now.ToString("MMMM yyyy"), 0);
        return Ok(ApiResponse<WhatsAppResultDto>.Ok(result, result.Message));
    }

    [HttpPost("send-custom")]
    public async Task<ActionResult<ApiResponse<WhatsAppResultDto>>> SendCustom([FromBody] SendWhatsAppNotificationDto request)
    {
        var result = await _whatsAppService.SendCustomMessageAsync(request.StudentId, request.CustomMessage ?? "Namaskaram from Veera Silambam Academy!");
        return Ok(ApiResponse<WhatsAppResultDto>.Ok(result, result.Message));
    }

    [HttpPost("send-bulk-reminders")]
    public async Task<ActionResult<ApiResponse<BulkWhatsAppResultDto>>> SendBulkReminders()
    {
        var waResult = await _whatsAppService.SendBulkFeeRemindersAsync();
        var (emailSent, emailFailed, _, emailSimulated) = await _emailService.SendBulkFeeRemindersAsync();

        var emailNote = emailSimulated
            ? "Email: simulation mode (Gmail not configured in Settings)."
            : $"Email: sent to {emailSent} parents ({emailFailed} failed).";

        waResult.Message = $"{waResult.Message} | {emailNote}";
        return Ok(ApiResponse<BulkWhatsAppResultDto>.Ok(waResult, waResult.Message));
    }
}

