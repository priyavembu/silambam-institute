using System.ComponentModel.DataAnnotations;

namespace SilambamInstitute.Application.DTOs;

public class BatchDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Schedule { get; set; } = string.Empty;
    public string TimeSlot { get; set; } = string.Empty;
    public int MaxCapacity { get; set; }
    public string? InstructorName { get; set; }
    public bool IsActive { get; set; }
    public int EnrolledStudentsCount { get; set; }
}

public class CreateBatchDto
{
    [Required]
    public string Name { get; set; } = string.Empty;
    [Required]
    public string Schedule { get; set; } = string.Empty;
    [Required]
    public string TimeSlot { get; set; } = string.Empty;
    public int MaxCapacity { get; set; } = 30;
    public string? InstructorName { get; set; }
    public bool IsActive { get; set; } = true;
}

public class UpdateBatchDto : CreateBatchDto
{
}
