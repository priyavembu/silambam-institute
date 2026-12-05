namespace SilambamInstitute.Domain.Entities;

public class InstituteSetting
{
    public int Id { get; set; } = 1;
    public string InstituteName { get; set; } = "Veera Silambam Academy";
    public string Tagline { get; set; } = "Traditional Tamil Martial Arts & Weapon Training";
    public string Address { get; set; } = "12/4 East Car Street, Tirunelveli, Tamil Nadu 627006";
    public string Phone { get; set; } = "+91 98765 43210";
    public string Email { get; set; } = "contact@veerasilambam.in";
    public int FeeDueDay { get; set; } = 5; // Day of month when fee is due (e.g. 5th)
    public decimal DefaultMonthlyFee { get; set; } = 1200m;

    // WhatsApp Cloud API Configuration
    public bool WhatsAppEnabled { get; set; } = false;
    public string? WhatsAppPhoneNumberId { get; set; }
    public string? WhatsAppAccessToken { get; set; }
    public string? WhatsAppBusinessAccountId { get; set; }
    public string? WhatsAppFeeReminderTemplate { get; set; } = "fee_reminder";
    public string? WhatsAppFeeReceiptTemplate { get; set; } = "fee_receipt";

    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}
