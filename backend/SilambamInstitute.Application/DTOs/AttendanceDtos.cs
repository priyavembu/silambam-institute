using System.ComponentModel.DataAnnotations;

namespace SilambamInstitute.Application.DTOs;

public class AttendanceRecordDto
{
    public int Id { get; set; }
    public int StudentId { get; set; }
    public string StudentCustomId { get; set; } = string.Empty;
    public string StudentName { get; set; } = string.Empty;
    public int BatchId { get; set; }
    public string BatchName { get; set; } = string.Empty;
    public DateTime Date { get; set; }
    public string Status { get; set; } = "Present";
    public string? Remarks { get; set; }
}

public class StudentAttendanceItemDto
{
    [Required]
    public int StudentId { get; set; }
    [Required]
    public string Status { get; set; } = "Present"; // Present, Absent, Late, Excused
    public string? Remarks { get; set; }
}

public class BatchAttendanceSubmissionDto
{
    [Required]
    public int BatchId { get; set; }

    [Required]
    public DateTime Date { get; set; }

    [Required]
    public List<StudentAttendanceItemDto> Attendances { get; set; } = new();
}

public class DailyAttendanceReportDto
{
    public DateTime Date { get; set; }
    public int BatchId { get; set; }
    public string BatchName { get; set; } = string.Empty;
    public int TotalStudents { get; set; }
    public int PresentCount { get; set; }
    public int AbsentCount { get; set; }
    public int LateCount { get; set; }
    public int ExcusedCount { get; set; }
    public double AttendanceRate => TotalStudents > 0 ? Math.Round((double)PresentCount / TotalStudents * 100, 1) : 0;
    public List<AttendanceRecordDto> Records { get; set; } = new();
}

public class MonthlyAttendanceReportDto
{
    public int Year { get; set; }
    public int Month { get; set; }
    public int BatchId { get; set; }
    public string BatchName { get; set; } = string.Empty;
    public List<StudentMonthlyAttendanceSummaryDto> Students { get; set; } = new();
}

public class StudentMonthlyAttendanceSummaryDto
{
    public int StudentId { get; set; }
    public string StudentCustomId { get; set; } = string.Empty;
    public string StudentName { get; set; } = string.Empty;
    public int TotalSessions { get; set; }
    public int PresentCount { get; set; }
    public int AbsentCount { get; set; }
    public int LateCount { get; set; }
    public double Percentage => TotalSessions > 0 ? Math.Round((double)PresentCount / TotalSessions * 100, 1) : 0;
    public Dictionary<string, string> DayStatuses { get; set; } = new(); // "2026-10-01" -> "Present"
}

public class ClassSessionSummaryDto
{
    public DateTime Date { get; set; }
    public int BatchId { get; set; }
    public string BatchName { get; set; } = string.Empty;
    public int TotalMarked { get; set; }
    public int PresentCount { get; set; }
    public int AbsentCount { get; set; }
    public int LateCount { get; set; }
    public double AttendanceRate => TotalMarked > 0 ? Math.Round((double)PresentCount / TotalMarked * 100, 1) : 0;
}
