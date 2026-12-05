namespace SilambamInstitute.Domain.Entities;

public class InstituteSetting
{
    public int Id { get; set; } = 1;
    public string InstituteName { get; set; } = "Veera Silambam Academy";
    public string Tagline { get; set; } = "Traditional Tamil Martial Arts & Weapon Training";
    public string Address { get; set; } = "12/4 East Car Street, Tirunelveli, Tamil Nadu 627006";
    public string Phone { get; set; } = "+91 98765 43210";
    public string Email { get; set; } = "contact@veerasilambam.in";
    public int FeeDueDay { get; set; } = 5;
    public decimal DefaultMonthlyFee { get; set; } = 1200m;

    // WhatsApp Cloud API Configuration
    public bool WhatsAppEnabled { get; set; } = false;
    public string? WhatsAppPhoneNumberId { get; set; }
    public string? WhatsAppAccessToken { get; set; }
    public string? WhatsAppBusinessAccountId { get; set; }
    public string? WhatsAppFeeReminderTemplate { get; set; } = "fee_reminder";
    public string? WhatsAppFeeReceiptTemplate { get; set; } = "fee_receipt";

    // Email (Gmail SMTP) Configuration
    public bool EmailEnabled { get; set; } = false;
    public string? SmtpHost { get; set; } = "smtp.gmail.com";
    public int SmtpPort { get; set; } = 587;
    public string? SmtpUsername { get; set; }   // your Gmail address
    public string? SmtpPassword { get; set; }   // Gmail App Password (not normal password)
    public string? EmailFromName { get; set; } = "Veera Silambam Academy";

    // Monthly Auto-Reminder Scheduler
    public bool AutoReminderEnabled { get; set; } = false;
    public int ReminderDayOfMonth { get; set; } = 1; // 1 = send on 1st of every month

    // UPI Payment Configuration (0% fee)
    public string? UpiId { get; set; } = "veerasilambam@okicici";
    public string? UpiPayeeName { get; set; } = "Veera Silambam Academy";

    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}
