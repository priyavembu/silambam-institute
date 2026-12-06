using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SilambamInstitute.Application.Common;
using SilambamInstitute.Application.DTOs;
using SilambamInstitute.Application.Interfaces;

namespace SilambamInstitute.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class AttendanceController : ControllerBase
{
    private readonly IAttendanceService _attendanceService;

    public AttendanceController(IAttendanceService attendanceService)
    {
        _attendanceService = attendanceService;
    }

    [HttpPost("batch")]
    public async Task<ActionResult<ApiResponse<bool>>> SubmitBatchAttendance([FromBody] BatchAttendanceSubmissionDto request)
    {
        var result = await _attendanceService.SubmitBatchAttendanceAsync(request);
        return Ok(ApiResponse<bool>.Ok(result, "Attendance submitted successfully."));
    }

    [HttpGet("daily")]
    public async Task<ActionResult<ApiResponse<DailyAttendanceReportDto>>> GetDailyReport([FromQuery] DateTime? date, [FromQuery] int? batchId)
    {
        var targetDate = date ?? DateTime.UtcNow;
        var result = await _attendanceService.GetDailyReportAsync(targetDate, batchId);
        return Ok(ApiResponse<DailyAttendanceReportDto>.Ok(result));
    }

    [HttpGet("monthly")]
    public async Task<ActionResult<ApiResponse<MonthlyAttendanceReportDto>>> GetMonthlyReport([FromQuery] int? year, [FromQuery] int? month, [FromQuery] int batchId)
    {
        var now = DateTime.UtcNow;
        var y = year ?? now.Year;
        var m = month ?? now.Month;
        var result = await _attendanceService.GetMonthlyReportAsync(y, m, batchId);
        return Ok(ApiResponse<MonthlyAttendanceReportDto>.Ok(result));
    }

    [HttpGet("student/{studentId}")]
    public async Task<ActionResult<ApiResponse<List<AttendanceRecordDto>>>> GetStudentAttendance(int studentId)
    {
        var result = await _attendanceService.GetStudentAttendanceHistoryAsync(studentId);
        return Ok(ApiResponse<List<AttendanceRecordDto>>.Ok(result));
    }

    [HttpGet("sessions")]
    public async Task<ActionResult<ApiResponse<List<ClassSessionSummaryDto>>>> GetClassSessions(
        [FromQuery] int? batchId,
        [FromQuery] int? year,
        [FromQuery] int? month)
    {
        var result = await _attendanceService.GetClassSessionsAsync(batchId, year, month);
        return Ok(ApiResponse<List<ClassSessionSummaryDto>>.Ok(result));
    }
}
