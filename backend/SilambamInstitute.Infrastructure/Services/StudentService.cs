using Microsoft.EntityFrameworkCore;
using SilambamInstitute.Application.Common;
using SilambamInstitute.Application.DTOs;
using SilambamInstitute.Application.Interfaces;
using SilambamInstitute.Domain.Common;
using SilambamInstitute.Domain.Entities;
using SilambamInstitute.Infrastructure.Data;

namespace SilambamInstitute.Infrastructure.Services;

public class StudentService : IStudentService
{
    private readonly AppDbContext _context;

    public StudentService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<PagedResult<StudentDto>> GetStudentsAsync(StudentFilterDto filter)
    {
        var query = _context.Students
            .Include(s => s.Batch)
            .Include(s => s.FeePayments)
            .Include(s => s.AttendanceRecords)
            .AsNoTracking()
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(filter.Search))
        {
            var search = filter.Search.Trim().ToLower();
            query = query.Where(s =>
                s.FullName.ToLower().Contains(search) ||
                s.StudentId.ToLower().Contains(search) ||
                s.Phone.ToLower().Contains(search) ||
                s.ParentName.ToLower().Contains(search));
        }

        if (filter.BatchId.HasValue && filter.BatchId.Value > 0)
        {
            query = query.Where(s => s.BatchId == filter.BatchId.Value);
        }

        if (!string.IsNullOrWhiteSpace(filter.Status))
        {
            query = query.Where(s => s.Status.ToLower() == filter.Status.Trim().ToLower());
        }

        if (!string.IsNullOrWhiteSpace(filter.BeltLevel))
        {
            query = query.Where(s => s.BeltLevel.ToLower() == filter.BeltLevel.Trim().ToLower());
        }

        if (!string.IsNullOrWhiteSpace(filter.TrainingCategory))
        {
            query = query.Where(s => s.TrainingCategory.ToLower() == filter.TrainingCategory.Trim().ToLower());
        }

        var totalCount = await query.CountAsync();

        var pageNumber = filter.PageNumber > 0 ? filter.PageNumber : 1;
        var pageSize = filter.PageSize > 0 ? filter.PageSize : 50;

        var items = await query
            .OrderByDescending(s => s.Id)
            .Skip((pageNumber - 1) * pageSize)
            .Take(pageSize)
            .Select(s => MapToDto(s))
            .ToListAsync();

        return new PagedResult<StudentDto>
        {
            Items = items,
            TotalCount = totalCount,
            PageNumber = pageNumber,
            PageSize = pageSize
        };
    }

    public async Task<StudentDto> GetByIdAsync(int id)
    {
        var student = await _context.Students
            .Include(s => s.Batch)
            .Include(s => s.FeePayments)
            .Include(s => s.AttendanceRecords)
            .AsNoTracking()
            .FirstOrDefaultAsync(s => s.Id == id);

        if (student == null)
            throw new AppException($"Student with ID {id} not found.", 404);

        return MapToDto(student);
    }

    public async Task<StudentDto> CreateStudentAsync(CreateStudentDto request, bool isPublicRegistration = false)
    {
        var studentId = await GenerateNextStudentIdAsync();

        var student = new Student
        {
            StudentId = studentId,
            FullName = request.FullName.Trim(),
            Gender = request.Gender.Trim(),
            DateOfBirth = DateTime.SpecifyKind(request.DateOfBirth, DateTimeKind.Utc),
            BloodGroup = request.BloodGroup.Trim(),
            HeightCm = request.HeightCm,
            WeightKg = request.WeightKg,
            Community = request.Community?.Trim(),
            Education = request.Education?.Trim(),
            Email = request.Email?.Trim(),
            PhotoUrl = request.PhotoUrl?.Trim(),

            BodyScars = request.BodyScars?.Trim(),
            IdentificationMarks = request.IdentificationMarks?.Trim(),
            PreviousExperience = request.PreviousExperience?.Trim(),
            ExperienceDuration = request.ExperienceDuration?.Trim(),

            ParentName = request.ParentName.Trim(),
            Phone = request.Phone.Trim(),
            AlternatePhone = request.AlternatePhone?.Trim(),
            EmergencyContactName = request.EmergencyContactName?.Trim(),
            EmergencyContactPhone = request.EmergencyContactPhone?.Trim(),
            Address = request.Address.Trim(),
            AadharNumber = request.AadharNumber?.Trim(),
            BirthCertificateNumber = request.BirthCertificateNumber?.Trim(),

            TrainingCategory = string.IsNullOrWhiteSpace(request.TrainingCategory) ? "Traditional Silambam" : request.TrainingCategory.Trim(),
            PreferredTiming = request.PreferredTiming?.Trim(),
            BatchId = request.BatchId,
            BeltLevel = string.IsNullOrWhiteSpace(request.BeltLevel) ? BeltLevels.White : request.BeltLevel.Trim(),
            Status = isPublicRegistration ? "Active" : (string.IsNullOrWhiteSpace(request.Status) ? "Active" : request.Status.Trim()),
            MonthlyFee = request.MonthlyFee.HasValue && request.MonthlyFee.Value > 0 ? request.MonthlyFee.Value : 1200m,
            JoiningDate = request.JoiningDate.HasValue ? DateTime.SpecifyKind(request.JoiningDate.Value, DateTimeKind.Utc) : DateTime.UtcNow,
            RulesAgreed = request.RulesAgreed,
            Notes = request.Notes?.Trim(),
            CreatedAt = DateTime.UtcNow
        };


        _context.Students.Add(student);
        await _context.SaveChangesAsync();

        return await GetByIdAsync(student.Id);
    }

    public async Task<StudentDto> UpdateStudentAsync(int id, UpdateStudentDto request)
    {
        var student = await _context.Students.FirstOrDefaultAsync(s => s.Id == id);
        if (student == null)
            throw new AppException($"Student with ID {id} not found.", 404);

        student.FullName = request.FullName.Trim();
        student.Gender = request.Gender.Trim();
        student.DateOfBirth = DateTime.SpecifyKind(request.DateOfBirth, DateTimeKind.Utc);
        student.BloodGroup = request.BloodGroup.Trim();
        student.HeightCm = request.HeightCm;
        student.WeightKg = request.WeightKg;
        student.Community = request.Community?.Trim();
        student.Education = request.Education?.Trim();
        student.Email = request.Email?.Trim();
        student.PhotoUrl = request.PhotoUrl?.Trim();

        student.BodyScars = request.BodyScars?.Trim();
        student.IdentificationMarks = request.IdentificationMarks?.Trim();
        student.PreviousExperience = request.PreviousExperience?.Trim();
        student.ExperienceDuration = request.ExperienceDuration?.Trim();

        student.ParentName = request.ParentName.Trim();
        student.Phone = request.Phone.Trim();
        student.AlternatePhone = request.AlternatePhone?.Trim();
        student.EmergencyContactName = request.EmergencyContactName?.Trim();
        student.EmergencyContactPhone = request.EmergencyContactPhone?.Trim();
        student.Address = request.Address.Trim();
        student.AadharNumber = request.AadharNumber?.Trim();
        student.BirthCertificateNumber = request.BirthCertificateNumber?.Trim();

        student.TrainingCategory = string.IsNullOrWhiteSpace(request.TrainingCategory) ? "Traditional Silambam" : request.TrainingCategory.Trim();
        student.PreferredTiming = request.PreferredTiming?.Trim();
        student.BatchId = request.BatchId;
        student.BeltLevel = string.IsNullOrWhiteSpace(request.BeltLevel) ? BeltLevels.White : request.BeltLevel.Trim();
        student.Status = string.IsNullOrWhiteSpace(request.Status) ? "Active" : request.Status.Trim();
        if (request.MonthlyFee.HasValue && request.MonthlyFee.Value >= 0)
        {
            student.MonthlyFee = request.MonthlyFee.Value;
        }
        student.JoiningDate = DateTime.SpecifyKind(request.JoiningDate, DateTimeKind.Utc);
        student.RulesAgreed = request.RulesAgreed;
        student.Notes = request.Notes?.Trim();
        student.UpdatedAt = DateTime.UtcNow;


        await _context.SaveChangesAsync();
        return await GetByIdAsync(student.Id);
    }

    public async Task<bool> DeactivateStudentAsync(int id)
    {
        var student = await _context.Students.FirstOrDefaultAsync(s => s.Id == id);
        if (student == null)
            throw new AppException($"Student with ID {id} not found.", 404);

        student.Status = "Inactive";
        student.UpdatedAt = DateTime.UtcNow;
        await _context.SaveChangesAsync();
        return true;
    }

    public async Task<bool> ActivateStudentAsync(int id)
    {
        var student = await _context.Students.FirstOrDefaultAsync(s => s.Id == id);
        if (student == null)
            throw new AppException($"Student with ID {id} not found.", 404);

        student.Status = "Active";
        student.UpdatedAt = DateTime.UtcNow;
        await _context.SaveChangesAsync();
        return true;
    }

    public async Task<List<StudentDto>> GetStudentsByBatchAsync(int batchId)
    {
        return await _context.Students
            .Include(s => s.Batch)
            .Include(s => s.FeePayments)
            .Include(s => s.AttendanceRecords)
            .AsNoTracking()
            .Where(s => s.BatchId == batchId && s.Status == "Active")
            .OrderBy(s => s.FullName)
            .Select(s => MapToDto(s))
            .ToListAsync();
    }

    private async Task<string> GenerateNextStudentIdAsync()
    {
        var year = DateTime.UtcNow.Year;
        var prefix = $"SIL-{year}-";
        var count = await _context.Students.CountAsync(s => s.StudentId.StartsWith(prefix));
        
        var nextSeq = count + 1;
        var candidate = $"{prefix}{nextSeq:D4}";

        while (await _context.Students.AnyAsync(s => s.StudentId == candidate))
        {
            nextSeq++;
            candidate = $"{prefix}{nextSeq:D4}";
        }

        return candidate;
    }

    private static StudentDto MapToDto(Student s)
    {
        var totalFees = s.FeePayments?.Sum(f => f.Amount) ?? 0;
        var lastPayment = s.FeePayments?.OrderByDescending(f => f.PaymentDate).FirstOrDefault()?.MonthFor ?? "None";
        
        var totalAttendance = s.AttendanceRecords?.Count ?? 0;
        var presentCount = s.AttendanceRecords?.Count(a => a.Status == "Present") ?? 0;
        var attendanceRate = totalAttendance > 0 ? (int)Math.Round((double)presentCount / totalAttendance * 100) : 0;

        return new StudentDto
        {
            Id = s.Id,
            StudentId = s.StudentId,
            FullName = s.FullName,
            Gender = s.Gender,
            DateOfBirth = s.DateOfBirth,
            BloodGroup = s.BloodGroup,
            HeightCm = s.HeightCm,
            WeightKg = s.WeightKg,
            Community = s.Community,
            Education = s.Education,
            Email = s.Email,
            PhotoUrl = s.PhotoUrl,

            BodyScars = s.BodyScars,
            IdentificationMarks = s.IdentificationMarks,
            PreviousExperience = s.PreviousExperience,
            ExperienceDuration = s.ExperienceDuration,

            ParentName = s.ParentName,
            Phone = s.Phone,
            AlternatePhone = s.AlternatePhone,
            EmergencyContactName = s.EmergencyContactName,
            EmergencyContactPhone = s.EmergencyContactPhone,
            Address = s.Address,
            AadharNumber = s.AadharNumber,
            BirthCertificateNumber = s.BirthCertificateNumber,

            TrainingCategory = s.TrainingCategory,
            PreferredTiming = s.PreferredTiming,
            JoiningDate = s.JoiningDate,
            BatchId = s.BatchId,
            BatchName = s.Batch?.Name,
            BeltLevel = s.BeltLevel,
            Status = s.Status,
            MonthlyFee = s.MonthlyFee,
            RulesAgreed = s.RulesAgreed,
            Notes = s.Notes,
            CreatedAt = s.CreatedAt,
            TotalFeesPaid = totalFees,
            LastFeePaymentMonth = lastPayment,
            AttendancePercentage = attendanceRate
        };

    }
}
