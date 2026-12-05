using System.ComponentModel.DataAnnotations;

namespace SilambamInstitute.Application.DTOs;

public class CreateStudentDto
{
    [Required(ErrorMessage = "Full Name is required")]
    public string FullName { get; set; } = string.Empty; // 1. பெயர்

    [Required(ErrorMessage = "Gender is required")]
    public string Gender { get; set; } = string.Empty;

    [Required(ErrorMessage = "Date of Birth is required")]
    public DateTime DateOfBirth { get; set; } // 10. DOB

    [Required(ErrorMessage = "Blood Group is required")]
    public string BloodGroup { get; set; } = string.Empty; // 9. Blood group

    public double? HeightCm { get; set; } // 12. Height
    public double? WeightKg { get; set; } // 13. Weight
    public string? Community { get; set; } // 11. Community
    public string? Education { get; set; } // 7. கல்வி
    public string? Email { get; set; } // 8. மெயில் ID
    public string? PhotoUrl { get; set; } // 5. Photo

    // Identification Marks & Experience
    public string? BodyScars { get; set; } // 14. உடலின் தழும்பு
    public string? IdentificationMarks { get; set; } // 19. பிறந்த அடையாளங்கள்
    public string? PreviousExperience { get; set; } // 18. உடற்பயிற்சி / தற்காப்புக்கலை அனுபவம்
    public string? ExperienceDuration { get; set; } // கால அளவு

    // Parent / Contact
    [Required(ErrorMessage = "Parent/Guardian Name is required")]
    public string ParentName { get; set; } = string.Empty; // 2. பெற்றோர் பெயர்

    [Required(ErrorMessage = "Phone number is required")]
    public string Phone { get; set; } = string.Empty; // 4. தொடர்பு எண்

    public string? AlternatePhone { get; set; } // 6. மாற்று தொலைபேசி எண்
    public string? EmergencyContactName { get; set; } // 15. அவசர தொடர்பு பெயர்
    public string? EmergencyContactPhone { get; set; } // 15. அவசர தொடர்பு எண்

    [Required(ErrorMessage = "Address is required")]
    public string Address { get; set; } = string.Empty; // 3. முகவரி

    // Documents (Optional)
    public string? AadharNumber { get; set; } // 16. ஆவண எண்கள் (Aadhar)
    public string? BirthCertificateNumber { get; set; } // 16. ஆவண எண்கள் (Birth Certificate)

    // Training preferences
    public string TrainingCategory { get; set; } = "Traditional Silambam"; // பயிற்சி பெறும் வகை
    public string? PreferredTiming { get; set; } // பயிற்சி நேரங்கள்
    public int? BatchId { get; set; }
    public string? BeltLevel { get; set; }
    public string? Status { get; set; }
    public decimal? MonthlyFee { get; set; } // மாதக் கட்டணம்
    public DateTime? JoiningDate { get; set; } // 17. சேரும் தேதி
    public bool RulesAgreed { get; set; } = true; // 20. Rule form agreement
    public string? Notes { get; set; }
}


public class UpdateStudentDto
{
    [Required]
    public string FullName { get; set; } = string.Empty;
    public string Gender { get; set; } = string.Empty;
    public DateTime DateOfBirth { get; set; }
    public string BloodGroup { get; set; } = string.Empty;
    public double? HeightCm { get; set; }
    public double? WeightKg { get; set; }
    public string? Community { get; set; }
    public string? Education { get; set; }
    public string? Email { get; set; }
    public string? PhotoUrl { get; set; }

    public string? BodyScars { get; set; }
    public string? IdentificationMarks { get; set; }
    public string? PreviousExperience { get; set; }
    public string? ExperienceDuration { get; set; }

    public string ParentName { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;
    public string? AlternatePhone { get; set; }
    public string? EmergencyContactName { get; set; }
    public string? EmergencyContactPhone { get; set; }
    public string Address { get; set; } = string.Empty;

    public string? AadharNumber { get; set; }
    public string? BirthCertificateNumber { get; set; }

    public string TrainingCategory { get; set; } = "Traditional Silambam";
    public string? PreferredTiming { get; set; }
    public DateTime JoiningDate { get; set; }
    public int? BatchId { get; set; }
    public string BeltLevel { get; set; } = "White";
    public string Status { get; set; } = "Active";
    public decimal? MonthlyFee { get; set; } // மாதக் கட்டணம்
    public bool RulesAgreed { get; set; } = true;
    public string? Notes { get; set; }
}

public class StudentDto
{
    public int Id { get; set; }
    public string StudentId { get; set; } = string.Empty;
    public string FullName { get; set; } = string.Empty;
    public string Gender { get; set; } = string.Empty;
    public DateTime DateOfBirth { get; set; }
    public string BloodGroup { get; set; } = string.Empty;
    public double? HeightCm { get; set; }
    public double? WeightKg { get; set; }
    public string? Community { get; set; }
    public string? Education { get; set; }
    public string? Email { get; set; }
    public string? PhotoUrl { get; set; }

    public string? BodyScars { get; set; }
    public string? IdentificationMarks { get; set; }
    public string? PreviousExperience { get; set; }
    public string? ExperienceDuration { get; set; }

    public string ParentName { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;
    public string? AlternatePhone { get; set; }
    public string? EmergencyContactName { get; set; }
    public string? EmergencyContactPhone { get; set; }
    public string Address { get; set; } = string.Empty;

    public string? AadharNumber { get; set; }
    public string? BirthCertificateNumber { get; set; }

    public string TrainingCategory { get; set; } = "Traditional Silambam";
    public string? PreferredTiming { get; set; }
    public DateTime JoiningDate { get; set; }
    public int? BatchId { get; set; }
    public string? BatchName { get; set; }
    public string BeltLevel { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty;
    public decimal MonthlyFee { get; set; } = 1200m;
    public bool RulesAgreed { get; set; }
    public string? Notes { get; set; }
    public DateTime CreatedAt { get; set; }
    public decimal TotalFeesPaid { get; set; }
    public string LastFeePaymentMonth { get; set; } = string.Empty;
    public int AttendancePercentage { get; set; }
}


public class StudentFilterDto
{
    public string? Search { get; set; }
    public int? BatchId { get; set; }
    public string? Status { get; set; }
    public string? BeltLevel { get; set; }
    public string? TrainingCategory { get; set; }
    public int PageNumber { get; set; } = 1;
    public int PageSize { get; set; } = 50;
}
