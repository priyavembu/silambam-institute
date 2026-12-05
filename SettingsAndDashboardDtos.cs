using System.ComponentModel.DataAnnotations;

namespace SilambamInstitute.Application.DTOs;

public class InstituteSettingDto
{
    public int Id { get; set; }
    public string InstituteName { get; set; } = string.Empty;
    public string Tagline { get; set; } = string.Empty;
    public string Address { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public int FeeDueDay { get; set; }
    public decimal DefaultMonthlyFee { get; set; }

    public bool WhatsAppEnabled { get; set; }
    public string? WhatsAppPhoneNumberId { get; set; }
    public string? WhatsAppAccessToken { get; set; } // Masked when returned to client
    public string? WhatsAppBusinessAccountId { get; set; }
    public string? WhatsAppFeeReminderTemplate { get; set; }
    public string? WhatsAppFeeReceiptTemplate { get; set; }
}

public class UpdateSettingDto
{
    [Required]
    public string InstituteName { get; set; } = string.Empty;
    public string Tagline { get; set; } = string.Empty;
    [Required]
    public string Address { get; set; } = string.Empty;
    [Required]
    public string Phone { get; set; } = string.Empty;
    [EmailAddress]
    public string Email { get; set; } = string.Empty;
    [Range(1, 31)]
    public int FeeDueDay { get; set; } = 5;
    [Range(0, 100000)]
    public decimal DefaultMonthlyFee { get; set; } = 1200;

    public bool WhatsAppEnabled { get; set; }
    public string? WhatsAppPhoneNumberId { get; set; }
    public string? WhatsAppAccessToken { get; set; }
    public string? WhatsAppBusinessAccountId { get; set; }
    public string? WhatsAppFeeReminderTemplate { get; set; }
    public string? WhatsAppFeeReceiptTemplate { get; set; }
}

public class DashboardStatsDto
{
    public int TotalStudents { get; set; }
    public int ActiveStudents { get; set; }
    public int NewAdmissionsThisMonth { get; set; }
    public decimal FeesCollectedThisMonth { get; set; }
    public int PendingFeesCount { get; set; }
    public decimal PendingFeesAmount { get; set; }
    public List<MonthlyRevenueDto> SixMonthRevenue { get; set; } = new();
    public List<StudentDto> RecentStudents { get; set; } = new();
    public List<FeePaymentDto> RecentPayments { get; set; } = new();
}

public class SendWhatsAppNotificationDto
{
    public int StudentId { get; set; }
    public string NotificationType { get; set; } = "fee_receipt"; // fee_receipt, fee_reminder, fee_overdue, custom
    public string? CustomMessage { get; set; }
    public int? FeePaymentId { get; set; }
}

public class WhatsAppResultDto
{
    public bool Success { get; set; }
    public string Message { get; set; } = string.Empty;
    public bool WasSimulated { get; set; }
}

public class BulkWhatsAppResultDto
{
    public int TotalPending { get; set; }
    public int TotalSent { get; set; }
    public int TotalFailed { get; set; }
    public bool WasSimulated { get; set; }
    public string Message { get; set; } = string.Empty;
}

