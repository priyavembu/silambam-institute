using SilambamInstitute.Domain.Common;

namespace SilambamInstitute.Domain.Entities;

public class Student
{
    public int Id { get; set; }
    public string StudentId { get; set; } = string.Empty; // e.g. SIL-2026-0001
    public string FullName { get; set; } = string.Empty; // 1. பெயர்
    public string Gender { get; set; } = string.Empty; // Male, Female, Other
    public DateTime DateOfBirth { get; set; } // 10. DOB
    public string BloodGroup { get; set; } = string.Empty; // 9. Blood group
    public double? HeightCm { get; set; } // 12. Height
    public double? WeightKg { get; set; } // 13. Weight
    public string? Community { get; set; } // 11. Community
    public string? Education { get; set; } // 7. கல்வி (School / College / Std)
    public string? Email { get; set; } // 8. மெயில் ID
    public string? PhotoUrl { get; set; } // 5. Photo

    // Identification & Medical
    public string? BodyScars { get; set; } // 14. உடலின் தழும்பு
    public string? IdentificationMarks { get; set; } // 19. பிறந்த அடையாளங்கள் (Birthmarks)
    public string? PreviousExperience { get; set; } // 18. உடற்பயிற்சி / தற்காப்புக்கலை அனுபவம்
    public string? ExperienceDuration { get; set; } // கால அளவு (e.g. 6 Months, 1 Year)

    // Parent / Contact Info
    public string ParentName { get; set; } = string.Empty; // 2. பெற்றோர் பெயர்
    public string Phone { get; set; } = string.Empty; // 4. தொடர்பு எண்
    public string? AlternatePhone { get; set; } // 6. மாற்று தொலைபேசி எண்
    public string? EmergencyContactName { get; set; } // 15. அவசர தொடர்பு பெயர்
    public string? EmergencyContactPhone { get; set; } // 15. அவசர கால தொடர்பு எண்
    public string Address { get; set; } = string.Empty; // 3. முகவரி

    // Documents
    public string? AadharNumber { get; set; } // 16. ஆவண எண்கள் (Aadhar)
    public string? BirthCertificateNumber { get; set; } // 16. ஆவண எண்கள் (Birth Certificate)

    // Academy Preferences & Details
    public string TrainingCategory { get; set; } = "Traditional Silambam"; // பயிற்சி பெறும் வகை
    public string? PreferredTiming { get; set; } // பயிற்சி நேரங்கள் (e.g. Morning 6:00 - 7:00 AM)
    public DateTime JoiningDate { get; set; } = DateTime.UtcNow; // 17. சேரும் தேதி
    public int? BatchId { get; set; }
    public Batch? Batch { get; set; }
    public string BeltLevel { get; set; } = BeltLevels.White;
    public string Status { get; set; } = "Active";
    public decimal MonthlyFee { get; set; } = 1200m; // மாதக் கட்டணம் (Individual monthly fee)
    public bool RulesAgreed { get; set; } = true; // 20. Rule form / Declaration
    public string? Notes { get; set; }


    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? UpdatedAt { get; set; }

    public ICollection<FeePayment> FeePayments { get; set; } = new List<FeePayment>();
    public ICollection<AttendanceRecord> AttendanceRecords { get; set; } = new List<AttendanceRecord>();
}
