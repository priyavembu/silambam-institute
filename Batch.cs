namespace SilambamInstitute.Domain.Entities;

public class Batch
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Schedule { get; set; } = string.Empty; // e.g. "Mon, Wed, Fri"
    public string TimeSlot { get; set; } = string.Empty; // e.g. "06:00 AM - 07:30 AM"
    public int MaxCapacity { get; set; } = 30;
    public string? InstructorName { get; set; }
    public bool IsActive { get; set; } = true;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public ICollection<Student> Students { get; set; } = new List<Student>();
    public ICollection<AttendanceRecord> AttendanceRecords { get; set; } = new List<AttendanceRecord>();
}
