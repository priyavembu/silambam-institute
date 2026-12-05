namespace SilambamInstitute.Domain.Entities;

public class FeePayment
{
    public int Id { get; set; }
    public int StudentId { get; set; }
    public Student Student { get; set; } = null!;

    public string ReceiptNumber { get; set; } = string.Empty; // e.g. REC-2026-0001
    public decimal Amount { get; set; }
    public string FeeType { get; set; } = "Monthly Tuition"; // Monthly Tuition, Admission Fee, Uniform & Stick, Belt Exam Fee, Other
    public DateTime PaymentDate { get; set; } = DateTime.UtcNow;
    public string MonthFor { get; set; } = string.Empty; // e.g. "October 2026"
    public string PaymentMethod { get; set; } = "Cash"; // Cash, UPI, Bank Transfer, UPI (Online)
    public string PaymentStatus { get; set; } = "Verified"; // Verified, Pending Verification
    public string? TransactionReference { get; set; } // 12-digit UTR / UPI Ref
    public string? Notes { get; set; }
    public string? ReceivedBy { get; set; }
    public bool ReceiptSent { get; set; } = false;
    public DateTime? ReceiptSentAt { get; set; }
    public string? ReceiptSentStatus { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
