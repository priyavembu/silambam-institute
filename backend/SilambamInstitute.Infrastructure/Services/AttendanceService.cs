using Microsoft.EntityFrameworkCore;
using SilambamInstitute.Application.Common;
using SilambamInstitute.Application.DTOs;
using SilambamInstitute.Application.Interfaces;
using SilambamInstitute.Domain.Entities;
using SilambamInstitute.Infrastructure.Data;

namespace SilambamInstitute.Infrastructure.Services;

public class AttendanceService : IAttendanceService
{
    private readonly AppDbContext _context;

    public AttendanceService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<bool> SubmitBatchAttendanceAsync(BatchAttendanceSubmissionDto request)
    {
        var targetDate = request.Date.Date;

        // Fetch existing records for this batch and date
        var existingRecords = await _context.AttendanceRecords
            .Where(a => a.BatchId == request.BatchId && a.Date.Date == targetDate)
            .ToListAsync();

        foreach (var item in request.Attendances)
        {
            var existing = existingRecords.FirstOrDefault(r => r.StudentId == item.StudentId);
            if (existing != null)
            {
                existing.Status = item.Status;
                existing.Remarks = item.Remarks;
            }
            else
            {
                var newRecord = new AttendanceRecord
                {
                    StudentId = item.StudentId,
                    BatchId = request.BatchId,
                    Date = DateTime.SpecifyKind(targetDate, DateTimeKind.Utc),
                    Status = item.Status,
                    Remarks = item.Remarks,
                    CreatedAt = DateTime.UtcNow
                };
                _context.AttendanceRecords.Add(newRecord);
            }
        }

        await _context.SaveChangesAsync();
        return true;
    }

    public async Task<DailyAttendanceReportDto> GetDailyReportAsync(DateTime date, int? batchId = null)
    {
        var targetDate = date.Date;

        var query = _context.AttendanceRecords
            .Include(a => a.Student)
            .Include(a => a.Batch)
            .AsNoTracking()
            .Where(a => a.Date.Date == targetDate);

        if (batchId.HasValue && batchId.Value > 0)
        {
            query = query.Where(a => a.BatchId == batchId.Value);
        }

        var records = await query.ToListAsync();
        var batch = batchId.HasValue ? await _context.Batches.FindAsync(batchId.Value) : null;

        var studentRecords = records.Select(r => new AttendanceRecordDto
        {
            Id = r.Id,
            StudentId = r.StudentId,
            StudentCustomId = r.Student?.StudentId ?? string.Empty,
            StudentName = r.Student?.FullName ?? string.Empty,
            BatchId = r.BatchId,
            BatchName = r.Batch?.Name ?? string.Empty,
            Date = r.Date,
            Status = r.Status,
            Remarks = r.Remarks
        }).ToList();

        var totalCount = studentRecords.Count;
        var presentCount = studentRecords.Count(r => r.Status == "Present");
        var absentCount = studentRecords.Count(r => r.Status == "Absent");
        var lateCount = studentRecords.Count(r => r.Status == "Late");
        var excusedCount = studentRecords.Count(r => r.Status == "Excused");

        return new DailyAttendanceReportDto
        {
            Date = targetDate,
            BatchId = batchId ?? 0,
            BatchName = batch?.Name ?? "All Batches",
            TotalStudents = totalCount,
            PresentCount = presentCount,
            AbsentCount = absentCount,
            LateCount = lateCount,
            ExcusedCount = excusedCount,
            Records = studentRecords
        };
    }

    public async Task<MonthlyAttendanceReportDto> GetMonthlyReportAsync(int year, int month, int batchId)
    {
        var batch = await _context.Batches.FindAsync(batchId);
        if (batch == null)
            throw new AppException($"Batch with ID {batchId} not found.", 404);

        var startOfMonth = new DateTime(year, month, 1, 0, 0, 0, DateTimeKind.Utc);
        var endOfMonth = startOfMonth.AddMonths(1);

        var records = await _context.AttendanceRecords
            .Where(a => a.BatchId == batchId && a.Date >= startOfMonth && a.Date < endOfMonth)
            .ToListAsync();

        var attendedStudentIds = records.Select(r => r.StudentId).Distinct().ToList();

        var students = await _context.Students
            .Where(s => s.Status == "Active" && (s.BatchId == batchId || attendedStudentIds.Contains(s.Id)))
            .OrderBy(s => s.FullName)
            .ToListAsync();

        var studentSummaries = new List<StudentMonthlyAttendanceSummaryDto>();

        foreach (var student in students)
        {
            var studentRecords = records.Where(r => r.StudentId == student.Id).ToList();
            var dayStatuses = studentRecords.ToDictionary(r => r.Date.ToString("yyyy-MM-dd"), r => r.Status);

            studentSummaries.Add(new StudentMonthlyAttendanceSummaryDto
            {
                StudentId = student.Id,
                StudentCustomId = student.StudentId,
                StudentName = student.FullName,
                TotalSessions = studentRecords.Count,
                PresentCount = studentRecords.Count(r => r.Status == "Present"),
                AbsentCount = studentRecords.Count(r => r.Status == "Absent"),
                LateCount = studentRecords.Count(r => r.Status == "Late"),
                DayStatuses = dayStatuses
            });
        }

        return new MonthlyAttendanceReportDto
        {
            Year = year,
            Month = month,
            BatchId = batchId,
            BatchName = batch.Name,
            Students = studentSummaries
        };
    }

    public async Task<List<AttendanceRecordDto>> GetStudentAttendanceHistoryAsync(int studentId)
    {
        return await _context.AttendanceRecords
            .Include(a => a.Batch)
            .Include(a => a.Student)
            .AsNoTracking()
            .Where(a => a.StudentId == studentId)
            .OrderByDescending(a => a.Date)
            .Select(a => new AttendanceRecordDto
            {
                Id = a.Id,
                StudentId = a.StudentId,
                StudentCustomId = a.Student.StudentId,
                StudentName = a.Student.FullName,
                BatchId = a.BatchId,
                BatchName = a.Batch.Name,
                Date = a.Date,
                Status = a.Status,
                Remarks = a.Remarks
            })
            .ToListAsync();
    }

    public async Task<List<ClassSessionSummaryDto>> GetClassSessionsAsync(int? batchId = null, int? year = null, int? month = null)
    {
        var query = _context.AttendanceRecords
            .Include(a => a.Batch)
            .AsNoTracking()
            .AsQueryable();

        if (batchId.HasValue && batchId.Value > 0)
            query = query.Where(a => a.BatchId == batchId.Value);

        if (year.HasValue && year.Value > 0)
        {
            if (month.HasValue && month.Value is >= 1 and <= 12)
            {
                var start = new DateTime(year.Value, month.Value, 1, 0, 0, 0, DateTimeKind.Utc);
                var end = start.AddMonths(1);
                query = query.Where(a => a.Date >= start && a.Date < end);
            }
            else
            {
                var start = new DateTime(year.Value, 1, 1, 0, 0, 0, DateTimeKind.Utc);
                var end = start.AddYears(1);
                query = query.Where(a => a.Date >= start && a.Date < end);
            }
        }

        var records = await query.ToListAsync();

        return records
            .GroupBy(r => new { Date = r.Date.Date, r.BatchId, BatchName = r.Batch?.Name ?? "Class" })
            .Select(g => new ClassSessionSummaryDto
            {
                Date = g.Key.Date,
                BatchId = g.Key.BatchId,
                BatchName = g.Key.BatchName,
                TotalMarked = g.Count(),
                PresentCount = g.Count(x => x.Status == "Present"),
                AbsentCount = g.Count(x => x.Status == "Absent"),
                LateCount = g.Count(x => x.Status == "Late")
            })
            .OrderByDescending(s => s.Date)
            .ThenBy(s => s.BatchName)
            .ToList();
    }
}
