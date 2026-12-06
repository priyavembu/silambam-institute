using SilambamInstitute.Application.Common;
using SilambamInstitute.Application.DTOs;

namespace SilambamInstitute.Application.Interfaces;

public interface IAuthService
{
    Task<LoginResponseDto> LoginAsync(LoginRequestDto request);
    Task<UserDto> CreateUserAsync(CreateUserDto request);
    Task<List<UserDto>> GetUsersAsync();
}

public interface IStudentService
{
    Task<PagedResult<StudentDto>> GetStudentsAsync(StudentFilterDto filter);
    Task<StudentDto> GetByIdAsync(int id);
    Task<StudentDto> CreateStudentAsync(CreateStudentDto request, bool isPublicRegistration = false);
    Task<StudentDto> UpdateStudentAsync(int id, UpdateStudentDto request);
    Task<bool> DeactivateStudentAsync(int id);
    Task<bool> ActivateStudentAsync(int id);
    Task<List<StudentDto>> GetStudentsByBatchAsync(int batchId);
}

public interface IBatchService
{
    Task<List<BatchDto>> GetAllBatchesAsync();
    Task<BatchDto> GetByIdAsync(int id);
    Task<BatchDto> CreateBatchAsync(CreateBatchDto request);
    Task<BatchDto> UpdateBatchAsync(int id, UpdateBatchDto request);
    Task<bool> DeleteBatchAsync(int id);
}

public interface IFeeService
{
    Task<FeePaymentDto> CollectFeeAsync(CollectFeeDto request, string? receivedBy);
    Task<List<FeePaymentDto>> GetPaymentHistoryAsync(int? studentId = null);
    Task<FeePaymentDto> GetPaymentByIdAsync(int id);
    Task<List<PendingFeeDto>> GetPendingFeesAsync();
    Task<List<MonthlyRevenueDto>> GetSixMonthRevenueAsync();
    Task<PublicFeeLookupDto> PublicLookupFeeAsync(string query);
    Task<FeePaymentDto> SubmitPublicUpiPaymentAsync(SubmitPublicUpiPaymentDto request);
    Task<FeePaymentDto> VerifyPaymentAsync(int feePaymentId);
}

public interface IAttendanceService
{
    Task<bool> SubmitBatchAttendanceAsync(BatchAttendanceSubmissionDto request);
    Task<DailyAttendanceReportDto> GetDailyReportAsync(DateTime date, int? batchId = null);
    Task<MonthlyAttendanceReportDto> GetMonthlyReportAsync(int year, int month, int batchId);
    Task<List<AttendanceRecordDto>> GetStudentAttendanceHistoryAsync(int studentId);
    Task<List<ClassSessionSummaryDto>> GetClassSessionsAsync(int? batchId = null, int? year = null, int? month = null);
}

public interface IDashboardService
{
    Task<DashboardStatsDto> GetStatsAsync();
}

public interface ISettingsService
{
    Task<InstituteSettingDto> GetSettingsAsync();
    Task<InstituteSettingDto> UpdateSettingsAsync(UpdateSettingDto request);
}

public interface IWhatsAppService
{
    Task<WhatsAppResultDto> SendFeeReceiptNotificationAsync(int feePaymentId);
    Task<WhatsAppResultDto> SendFeeReminderAsync(int studentId, string month, decimal? amount = null);
    Task<WhatsAppResultDto> SendCustomMessageAsync(int studentId, string message);
    Task<BulkWhatsAppResultDto> SendBulkFeeRemindersAsync();
}


