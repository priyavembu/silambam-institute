using Microsoft.EntityFrameworkCore;
using SilambamInstitute.Application.Common;
using SilambamInstitute.Application.DTOs;
using SilambamInstitute.Application.Interfaces;
using SilambamInstitute.Domain.Entities;
using SilambamInstitute.Infrastructure.Data;

namespace SilambamInstitute.Infrastructure.Services;

public class FeeService : IFeeService
{
    private readonly AppDbContext _context;

    public FeeService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<FeePaymentDto> CollectFeeAsync(CollectFeeDto request, string? receivedBy)
    {
        var student = await _context.Students.FirstOrDefaultAsync(s => s.Id == request.StudentId);
        if (student == null)
            throw new AppException($"Student with ID {request.StudentId} not found.", 404);

        var receiptNumber = await GenerateNextReceiptNumberAsync();

        var payment = new FeePayment
        {
            StudentId = request.StudentId,
            ReceiptNumber = receiptNumber,
            Amount = request.Amount,
            FeeType = request.FeeType.Trim(),
            PaymentDate = DateTime.SpecifyKind(request.PaymentDate, DateTimeKind.Utc),
            MonthFor = request.MonthFor.Trim(),
            PaymentMethod = request.PaymentMethod.Trim(),
            Notes = request.Notes?.Trim(),
            ReceivedBy = receivedBy ?? "Admin",
            CreatedAt = DateTime.UtcNow
        };

        _context.FeePayments.Add(payment);
        await _context.SaveChangesAsync();

        return await GetPaymentByIdAsync(payment.Id);
    }

    public async Task<List<FeePaymentDto>> GetPaymentHistoryAsync(int? studentId = null)
    {
        var query = _context.FeePayments
            .Include(f => f.Student)
            .AsNoTracking()
            .AsQueryable();

        if (studentId.HasValue && studentId.Value > 0)
        {
            query = query.Where(f => f.StudentId == studentId.Value);
        }

        return await query
            .OrderByDescending(f => f.PaymentDate)
            .ThenByDescending(f => f.Id)
            .Select(f => MapToDto(f))
            .ToListAsync();
    }

    public async Task<FeePaymentDto> GetPaymentByIdAsync(int id)
    {
        var payment = await _context.FeePayments
            .Include(f => f.Student)
            .AsNoTracking()
            .FirstOrDefaultAsync(f => f.Id == id);

        if (payment == null)
            throw new AppException($"Fee Payment with ID {id} not found.", 404);

        return MapToDto(payment);
    }

    public async Task<List<PendingFeeDto>> GetPendingFeesAsync()
    {
        var now = DateTime.UtcNow;
        var currentMonthStr = now.ToString("MMMM yyyy");
        var settings = await _context.InstituteSettings.FirstOrDefaultAsync() ?? new InstituteSetting();
        var dueDay = settings.FeeDueDay > 0 ? settings.FeeDueDay : 5;
        var defaultFee = settings.DefaultMonthlyFee > 0 ? settings.DefaultMonthlyFee : 1200m;

        // Active students
        var activeStudents = await _context.Students
            .Include(s => s.Batch)
            .Include(s => s.FeePayments)
            .Where(s => s.Status == "Active")
            .ToListAsync();

        var pendingList = new List<PendingFeeDto>();

        foreach (var student in activeStudents)
        {
            var hasPaidThisMonth = student.FeePayments.Any(f =>
                f.FeeType == "Monthly Tuition" &&
                f.MonthFor.Equals(currentMonthStr, StringComparison.OrdinalIgnoreCase));

            if (!hasPaidThisMonth)
            {
                var dueDateThisMonth = new DateTime(now.Year, now.Month, Math.Min(dueDay, DateTime.DaysInMonth(now.Year, now.Month)));
                var isOverdue = now.Date > dueDateThisMonth.Date;
                var daysOverdue = isOverdue ? (int)(now.Date - dueDateThisMonth.Date).TotalDays : 0;

                var studentFee = student.MonthlyFee > 0 ? student.MonthlyFee : defaultFee;

                pendingList.Add(new PendingFeeDto
                {
                    StudentId = student.Id,
                    StudentCustomId = student.StudentId,
                    StudentName = student.FullName,
                    ParentName = student.ParentName,
                    Phone = student.Phone,
                    BatchName = student.Batch?.Name ?? "Unassigned",
                    DueMonth = currentMonthStr,
                    DueAmount = studentFee,
                    DaysOverdue = daysOverdue,
                    Status = isOverdue ? "Overdue" : "Due"
                });

            }
        }

        return pendingList.OrderByDescending(p => p.DaysOverdue).ToList();
    }

    public async Task<List<MonthlyRevenueDto>> GetSixMonthRevenueAsync()
    {
        var now = DateTime.UtcNow;
        var result = new List<MonthlyRevenueDto>();

        for (int i = 5; i >= 0; i--)
        {
            var targetMonth = now.AddMonths(-i);
            var year = targetMonth.Year;
            var month = targetMonth.Month;
            var monthName = targetMonth.ToString("MMM yyyy");
            var monthKey = $"{year}-{month:D2}";

            var startOfMonth = new DateTime(year, month, 1, 0, 0, 0, DateTimeKind.Utc);
            var endOfMonth = startOfMonth.AddMonths(1);

            var monthlyPayments = await _context.FeePayments
                .Where(f => f.PaymentDate >= startOfMonth && f.PaymentDate < endOfMonth)
                .ToListAsync();

            result.Add(new MonthlyRevenueDto
            {
                MonthName = monthName,
                MonthKey = monthKey,
                TotalAmount = monthlyPayments.Sum(p => p.Amount),
                PaymentCount = monthlyPayments.Count
            });
        }

        return result;
    }

    private async Task<string> GenerateNextReceiptNumberAsync()
    {
        var year = DateTime.UtcNow.Year;
        var prefix = $"REC-{year}-";
        var count = await _context.FeePayments.CountAsync(f => f.ReceiptNumber.StartsWith(prefix));
        
        var nextSeq = count + 1;
        var candidate = $"{prefix}{nextSeq:D4}";

        while (await _context.FeePayments.AnyAsync(f => f.ReceiptNumber == candidate))
        {
            nextSeq++;
            candidate = $"{prefix}{nextSeq:D4}";
        }

        return candidate;
    }

    public async Task<PublicFeeLookupDto> PublicLookupFeeAsync(string query)
    {
        if (string.IsNullOrWhiteSpace(query))
            throw new AppException("Please enter your Student ID or Phone Number.", 400);

        var q = query.Trim().ToLower();
        var digits = new string(q.Where(char.IsDigit).ToArray());

        var students = await _context.Students
            .Include(s => s.Batch)
            .Include(s => s.FeePayments)
            .Where(s => s.Status == "Active")
            .ToListAsync();

        var student = students.FirstOrDefault(s =>
            s.StudentId.ToLower() == q ||
            (!string.IsNullOrEmpty(digits) && digits.Length >= 6 &&
             new string(s.Phone.Where(char.IsDigit).ToArray()).EndsWith(digits)));

        if (student == null)
            throw new AppException("No active student found with that Student ID or Phone Number.", 404);

        var settings = await _context.InstituteSettings.FirstOrDefaultAsync() ?? new InstituteSetting();
        var currentMonth = DateTime.UtcNow.ToString("MMMM yyyy");
        var monthlyFee = student.MonthlyFee > 0
            ? student.MonthlyFee
            : (settings.DefaultMonthlyFee > 0 ? settings.DefaultMonthlyFee : 1200m);

        var isPaid = student.FeePayments.Any(f =>
            f.FeeType == "Monthly Tuition" &&
            f.MonthFor.Equals(currentMonth, StringComparison.OrdinalIgnoreCase));

        return new PublicFeeLookupDto
        {
            StudentId = student.Id,
            StudentCustomId = student.StudentId,
            StudentName = student.FullName,
            BatchName = student.Batch?.Name,
            BeltLevel = student.BeltLevel,
            CurrentMonth = currentMonth,
            MonthlyFee = monthlyFee,
            IsCurrentMonthPaid = isPaid,
            UpiId = settings.UpiId,
            UpiPayeeName = settings.UpiPayeeName ?? settings.InstituteName
        };
    }

    public async Task<FeePaymentDto> SubmitPublicUpiPaymentAsync(SubmitPublicUpiPaymentDto request)
    {
        var student = await _context.Students.FindAsync(request.StudentId);
        if (student == null)
            throw new AppException("Student not found.", 404);

        var receiptNo = await GenerateNextReceiptNumberAsync();

        var payment = new FeePayment
        {
            StudentId = request.StudentId,
            ReceiptNumber = receiptNo,
            Amount = request.Amount,
            FeeType = "Monthly Tuition",
            PaymentDate = DateTime.UtcNow,
            MonthFor = request.MonthFor.Trim(),
            PaymentMethod = "UPI (Online)",
            PaymentStatus = "Pending Verification",
            TransactionReference = request.TransactionReference.Trim(),
            Notes = string.IsNullOrWhiteSpace(request.Notes)
                ? $"Online UPI UTR: {request.TransactionReference.Trim()}"
                : $"{request.Notes.Trim()} (UTR: {request.TransactionReference.Trim()})",
            ReceivedBy = "Online Website UPI",
            CreatedAt = DateTime.UtcNow
        };

        _context.FeePayments.Add(payment);
        await _context.SaveChangesAsync();

        return await GetPaymentByIdAsync(payment.Id);
    }

    public async Task<FeePaymentDto> VerifyPaymentAsync(int feePaymentId)
    {
        var payment = await _context.FeePayments.FindAsync(feePaymentId);
        if (payment == null)
            throw new AppException("Fee payment record not found.", 404);

        payment.PaymentStatus = "Verified";
        await _context.SaveChangesAsync();

        return await GetPaymentByIdAsync(payment.Id);
    }

    private static FeePaymentDto MapToDto(FeePayment f)
    {
        return new FeePaymentDto
        {
            Id = f.Id,
            StudentId = f.StudentId,
            StudentCustomId = f.Student?.StudentId ?? string.Empty,
            StudentName = f.Student?.FullName ?? string.Empty,
            StudentPhone = f.Student?.Phone ?? string.Empty,
            ReceiptNumber = f.ReceiptNumber,
            Amount = f.Amount,
            FeeType = f.FeeType,
            PaymentDate = f.PaymentDate,
            MonthFor = f.MonthFor,
            PaymentMethod = f.PaymentMethod,
            PaymentStatus = string.IsNullOrWhiteSpace(f.PaymentStatus) ? "Verified" : f.PaymentStatus,
            TransactionReference = f.TransactionReference,
            Notes = f.Notes,
            ReceivedBy = f.ReceivedBy,
            ReceiptSent = f.ReceiptSent,
            ReceiptSentAt = f.ReceiptSentAt,
            ReceiptSentStatus = f.ReceiptSentStatus,
            CreatedAt = f.CreatedAt
        };
    }
}
