using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SilambamInstitute.Application.Common;
using SilambamInstitute.Application.DTOs;
using SilambamInstitute.Application.Interfaces;

namespace SilambamInstitute.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class FeesController : ControllerBase
{
    private readonly IFeeService _feeService;

    public FeesController(IFeeService feeService)
    {
        _feeService = feeService;
    }

    [HttpPost("collect")]
    public async Task<ActionResult<ApiResponse<FeePaymentDto>>> CollectFee([FromBody] CollectFeeDto request)
    {
        var username = User.Identity?.Name ?? "Admin";
        var result = await _feeService.CollectFeeAsync(request, username);
        return Ok(ApiResponse<FeePaymentDto>.Ok(result, "Fee payment collected and receipt generated successfully."));
    }

    [HttpGet("history")]
    public async Task<ActionResult<ApiResponse<List<FeePaymentDto>>>> GetHistory([FromQuery] int? studentId)
    {
        var result = await _feeService.GetPaymentHistoryAsync(studentId);
        return Ok(ApiResponse<List<FeePaymentDto>>.Ok(result));
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<ApiResponse<FeePaymentDto>>> GetById(int id)
    {
        var result = await _feeService.GetPaymentByIdAsync(id);
        return Ok(ApiResponse<FeePaymentDto>.Ok(result));
    }

    [HttpGet("pending")]
    public async Task<ActionResult<ApiResponse<List<PendingFeeDto>>>> GetPending()
    {
        var result = await _feeService.GetPendingFeesAsync();
        return Ok(ApiResponse<List<PendingFeeDto>>.Ok(result));
    }

    [HttpGet("six-month-revenue")]
    public async Task<ActionResult<ApiResponse<List<MonthlyRevenueDto>>>> GetSixMonthRevenue()
    {
        var result = await _feeService.GetSixMonthRevenueAsync();
        return Ok(ApiResponse<List<MonthlyRevenueDto>>.Ok(result));
    }

    [HttpGet("public-lookup")]
    [AllowAnonymous]
    public async Task<ActionResult<ApiResponse<PublicFeeLookupDto>>> PublicLookup([FromQuery] string query)
    {
        var result = await _feeService.PublicLookupFeeAsync(query);
        return Ok(ApiResponse<PublicFeeLookupDto>.Ok(result));
    }

    [HttpPost("public-submit-upi")]
    [AllowAnonymous]
    public async Task<ActionResult<ApiResponse<FeePaymentDto>>> SubmitPublicUpi([FromBody] SubmitPublicUpiPaymentDto request)
    {
        var result = await _feeService.SubmitPublicUpiPaymentAsync(request);
        return Ok(ApiResponse<FeePaymentDto>.Ok(result, "Payment submitted! It will be verified by the academy admin shortly."));
    }

    [HttpPost("{id}/verify")]
    public async Task<ActionResult<ApiResponse<FeePaymentDto>>> VerifyPayment(int id)
    {
        var result = await _feeService.VerifyPaymentAsync(id);
        return Ok(ApiResponse<FeePaymentDto>.Ok(result, "Payment verified and approved!"));
    }
}
