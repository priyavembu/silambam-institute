using System.ComponentModel.DataAnnotations;

namespace SilambamInstitute.Application.DTOs;

public class FeePaymentDto
{
    public int Id { get; set; }
    public int StudentId { get; set; }
    public string StudentCustomId { get; set; } = string.Empty;
    public string StudentName { get; set; } = string.Empty;
    public string StudentPhone { get; set; } = string.Empty;
    public string ReceiptNumber { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public string FeeType { get; set; } = string.Empty;
    public DateTime PaymentDate { get; set; }
    public string MonthFor { get; set; } = string.Empty;
    public string PaymentMethod { get; set; } = string.Empty;
    public string PaymentStatus { get; set; } = "Verified";
    public string? TransactionReference { get; set; }
    public string? Notes { get; set; }
    public string? ReceivedBy { get; set; }
    public bool ReceiptSent { get; set; }
    public DateTime? ReceiptSentAt { get; set; }
    public string? ReceiptSentStatus { get; set; }
    public DateTime CreatedAt { get; set; }
}

public class CollectFeeDto
{
    [Required]
    public int StudentId { get; set; }

    [Required]
    [Range(1, 1000000, ErrorMessage = "Amount must be greater than 0")]
    public decimal Amount { get; set; }

    [Required]
    public string FeeType { get; set; } = "Monthly Tuition";

    public DateTime PaymentDate { get; set; } = DateTime.UtcNow;

    [Required]
    public string MonthFor { get; set; } = string.Empty; // e.g. "October 2026"

    [Required]
    public string PaymentMethod { get; set; } = "Cash"; // Cash, UPI, Bank Transfer

    public string? Notes { get; set; }
}

public class PendingFeeDto
{
    public int StudentId { get; set; }
    public string StudentCustomId { get; set; } = string.Empty;
    public string StudentName { get; set; } = string.Empty;
    public string ParentName { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;
    public string? BatchName { get; set; }
    public string DueMonth { get; set; } = string.Empty;
    public decimal DueAmount { get; set; }
    public int DaysOverdue { get; set; }
    public string Status { get; set; } = "Due"; // Due, Overdue
}

public class MonthlyRevenueDto
{
    public string MonthName { get; set; } = string.Empty; // e.g. "May 2026"
    public string MonthKey { get; set; } = string.Empty;  // e.g. "2026-05"
    public decimal TotalAmount { get; set; }
    public int PaymentCount { get; set; }
}

public class PublicFeeLookupDto
{
    public int StudentId { get; set; }
    public string StudentCustomId { get; set; } = string.Empty;
    public string StudentName { get; set; } = string.Empty;
    public string? BatchName { get; set; }
    public string BeltLevel { get; set; } = string.Empty;
    public string CurrentMonth { get; set; } = string.Empty;
    public decimal MonthlyFee { get; set; }
    public bool IsCurrentMonthPaid { get; set; }
    public string? UpiId { get; set; }
    public string? UpiPayeeName { get; set; }
}

public class SubmitPublicUpiPaymentDto
{
    [Required]
    public int StudentId { get; set; }

    [Required]
    [Range(1, 1000000)]
    public decimal Amount { get; set; }

    [Required]
    public string MonthFor { get; set; } = string.Empty;

    [Required(ErrorMessage = "Please enter the 12-digit UPI Transaction / UTR Number")]
    [MinLength(6, ErrorMessage = "Please enter a valid UPI Transaction / UTR Number")]
    public string TransactionReference { get; set; } = string.Empty;

    public string? Notes { get; set; }
}
