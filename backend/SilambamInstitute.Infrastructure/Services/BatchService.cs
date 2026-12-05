using Microsoft.EntityFrameworkCore;
using SilambamInstitute.Application.Common;
using SilambamInstitute.Application.DTOs;
using SilambamInstitute.Application.Interfaces;
using SilambamInstitute.Domain.Entities;
using SilambamInstitute.Infrastructure.Data;

namespace SilambamInstitute.Infrastructure.Services;

public class BatchService : IBatchService
{
    private readonly AppDbContext _context;

    public BatchService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<List<BatchDto>> GetAllBatchesAsync()
    {
        return await _context.Batches
            .Include(b => b.Students)
            .OrderBy(b => b.Id)
            .Select(b => new BatchDto
            {
                Id = b.Id,
                Name = b.Name,
                Schedule = b.Schedule,
                TimeSlot = b.TimeSlot,
                MaxCapacity = b.MaxCapacity,
                InstructorName = b.InstructorName,
                IsActive = b.IsActive,
                EnrolledStudentsCount = b.Students.Count(s => s.Status == "Active")
            })
            .ToListAsync();
    }

    public async Task<BatchDto> GetByIdAsync(int id)
    {
        var batch = await _context.Batches
            .Include(b => b.Students)
            .FirstOrDefaultAsync(b => b.Id == id);

        if (batch == null)
            throw new AppException($"Batch with ID {id} not found.", 404);

        return new BatchDto
        {
            Id = batch.Id,
            Name = batch.Name,
            Schedule = batch.Schedule,
            TimeSlot = batch.TimeSlot,
            MaxCapacity = batch.MaxCapacity,
            InstructorName = batch.InstructorName,
            IsActive = batch.IsActive,
            EnrolledStudentsCount = batch.Students.Count(s => s.Status == "Active")
        };
    }

    public async Task<BatchDto> CreateBatchAsync(CreateBatchDto request)
    {
        var batch = new Batch
        {
            Name = request.Name.Trim(),
            Schedule = request.Schedule.Trim(),
            TimeSlot = request.TimeSlot.Trim(),
            MaxCapacity = request.MaxCapacity,
            InstructorName = request.InstructorName?.Trim(),
            IsActive = request.IsActive,
            CreatedAt = DateTime.UtcNow
        };

        _context.Batches.Add(batch);
        await _context.SaveChangesAsync();

        return await GetByIdAsync(batch.Id);
    }

    public async Task<BatchDto> UpdateBatchAsync(int id, UpdateBatchDto request)
    {
        var batch = await _context.Batches.FirstOrDefaultAsync(b => b.Id == id);
        if (batch == null)
            throw new AppException($"Batch with ID {id} not found.", 404);

        batch.Name = request.Name.Trim();
        batch.Schedule = request.Schedule.Trim();
        batch.TimeSlot = request.TimeSlot.Trim();
        batch.MaxCapacity = request.MaxCapacity;
        batch.InstructorName = request.InstructorName?.Trim();
        batch.IsActive = request.IsActive;

        await _context.SaveChangesAsync();
        return await GetByIdAsync(batch.Id);
    }

    public async Task<bool> DeleteBatchAsync(int id)
    {
        var batch = await _context.Batches
            .Include(b => b.Students)
            .FirstOrDefaultAsync(b => b.Id == id);

        if (batch == null)
            throw new AppException($"Batch with ID {id} not found.", 404);

        if (batch.Students.Any(s => s.Status == "Active"))
        {
            throw new AppException("Cannot delete batch with active students enrolled. Please reassign students first.", 400);
        }

        _context.Batches.Remove(batch);
        await _context.SaveChangesAsync();
        return true;
    }
}
