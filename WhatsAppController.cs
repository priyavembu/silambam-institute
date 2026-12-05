using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SilambamInstitute.Application.Common;
using SilambamInstitute.Application.DTOs;
using SilambamInstitute.Application.Interfaces;

namespace SilambamInstitute.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class WhatsAppController : ControllerBase
{
    private readonly IWhatsAppService _whatsAppService;

    public WhatsAppController(IWhatsAppService whatsAppService)
    {
        _whatsAppService = whatsAppService;
    }

    [HttpPost("send-receipt/{feePaymentId}")]
    public async Task<ActionResult<ApiResponse<WhatsAppResultDto>>> SendFeeReceipt(int feePaymentId)
    {
        var result = await _whatsAppService.SendFeeReceiptNotificationAsync(feePaymentId);
        return Ok(ApiResponse<WhatsAppResultDto>.Ok(result, result.Message));
    }

    [HttpPost("send-reminder")]
    public async Task<ActionResult<ApiResponse<WhatsAppResultDto>>> SendFeeReminder([FromBody] SendWhatsAppNotificationDto request)
    {
        var result = await _whatsAppService.SendFeeReminderAsync(request.StudentId, "Current Month", null);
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
        var result = await _whatsAppService.SendBulkFeeRemindersAsync();
        return Ok(ApiResponse<BulkWhatsAppResultDto>.Ok(result, result.Message));
    }
}

