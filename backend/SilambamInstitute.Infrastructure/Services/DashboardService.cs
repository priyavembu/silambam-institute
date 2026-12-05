using Microsoft.EntityFrameworkCore;
using SilambamInstitute.Application.DTOs;
using SilambamInstitute.Application.Interfaces;
using SilambamInstitute.Infrastructure.Data;

namespace SilambamInstitute.Infrastructure.Services;

public class DashboardService : IDashboardService
{
    private readonly AppDbContext _context;
    private readonly IFeeService _feeService;

    public DashboardService(AppDbContext context, IFeeService feeService)
    {
        _context = context;
        _feeService = feeService;
    }

    public async Task<DashboardStatsDto> GetStatsAsync()
    {
        var now = DateTime.UtcNow;
        var startOfMonth = new DateTime(now.Year, now.Month, 1, 0, 0, 0, DateTimeKind.Utc);
        var endOfMonth = startOfMonth.AddMonths(1);

        var totalStudents = await _context.Students.CountAsync();
        var activeStudents = await _context.Students.CountAsync(s => s.Status == "Active");
        
        var newAdmissionsThisMonth = await _context.Students
            .CountAsync(s => s.JoiningDate >= startOfMonth && s.JoiningDate < endOfMonth);

        var feesCollectedThisMonth = await _context.FeePayments
            .Where(f => f.PaymentDate >= startOfMonth && f.PaymentDate < endOfMonth)
            .SumAsync(f => (decimal?)f.Amount) ?? 0m;

        var pendingFees = await _feeService.GetPendingFeesAsync();
        var pendingFeesCount = pendingFees.Count;
        var pendingFeesAmount = pendingFees.Sum(p => p.DueAmount);

        var sixMonthRevenue = await _feeService.GetSixMonthRevenueAsync();

        var recentStudents = await _context.Students
            .Include(s => s.Batch)
            .OrderByDescending(s => s.Id)
            .Take(5)
            .Select(s => new StudentDto
            {
                Id = s.Id,
                StudentId = s.StudentId,
                FullName = s.FullName,
                Gender = s.Gender,
                Phone = s.Phone,
                ParentName = s.ParentName,
                BeltLevel = s.BeltLevel,
                Status = s.Status,
                BatchName = s.Batch != null ? s.Batch.Name : "Unassigned",
                JoiningDate = s.JoiningDate,
                CreatedAt = s.CreatedAt
            })
            .ToListAsync();

        var recentPayments = await _context.FeePayments
            .Include(f => f.Student)
            .OrderByDescending(f => f.PaymentDate)
            .ThenByDescending(f => f.Id)
            .Take(5)
            .Select(f => new FeePaymentDto
            {
                Id = f.Id,
                StudentId = f.StudentId,
                StudentCustomId = f.Student.StudentId,
                StudentName = f.Student.FullName,
                ReceiptNumber = f.ReceiptNumber,
                Amount = f.Amount,
                FeeType = f.FeeType,
                PaymentDate = f.PaymentDate,
                MonthFor = f.MonthFor,
                PaymentMethod = f.PaymentMethod,
                ReceivedBy = f.ReceivedBy
            })
            .ToListAsync();

        return new DashboardStatsDto
        {
            TotalStudents = totalStudents,
            ActiveStudents = activeStudents,
            NewAdmissionsThisMonth = newAdmissionsThisMonth,
            FeesCollectedThisMonth = feesCollectedThisMonth,
            PendingFeesCount = pendingFeesCount,
            PendingFeesAmount = pendingFeesAmount,
            SixMonthRevenue = sixMonthRevenue,
            RecentStudents = recentStudents,
            RecentPayments = recentPayments
        };
    }
}
