using Microsoft.EntityFrameworkCore;
using SilambamInstitute.Domain.Entities;

namespace SilambamInstitute.Infrastructure.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
    {
    }

    public DbSet<Student> Students => Set<Student>();
    public DbSet<Batch> Batches => Set<Batch>();
    public DbSet<FeePayment> FeePayments => Set<FeePayment>();
    public DbSet<AttendanceRecord> AttendanceRecords => Set<AttendanceRecord>();
    public DbSet<User> Users => Set<User>();
    public DbSet<InstituteSetting> InstituteSettings => Set<InstituteSetting>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // Student configuration
        modelBuilder.Entity<Student>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.HasIndex(e => e.StudentId).IsUnique();
            entity.Property(e => e.StudentId).HasMaxLength(30).IsRequired();
            entity.Property(e => e.FullName).HasMaxLength(150).IsRequired();
            entity.Property(e => e.Gender).HasMaxLength(20);
            entity.Property(e => e.BloodGroup).HasMaxLength(10);
            entity.Property(e => e.ParentName).HasMaxLength(150).IsRequired();
            entity.Property(e => e.Phone).HasMaxLength(25).IsRequired();
            entity.Property(e => e.BeltLevel).HasMaxLength(50).IsRequired();
            entity.Property(e => e.Status).HasMaxLength(30).IsRequired();

            entity.HasOne(e => e.Batch)
                  .WithMany(b => b.Students)
                  .HasForeignKey(e => e.BatchId)
                  .OnDelete(DeleteBehavior.SetNull);
        });

        // Batch configuration
        modelBuilder.Entity<Batch>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Name).HasMaxLength(100).IsRequired();
            entity.Property(e => e.Schedule).HasMaxLength(100);
            entity.Property(e => e.TimeSlot).HasMaxLength(50);
        });

        // FeePayment configuration
        modelBuilder.Entity<FeePayment>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.HasIndex(e => e.ReceiptNumber).IsUnique();
            entity.Property(e => e.ReceiptNumber).HasMaxLength(50).IsRequired();
            entity.Property(e => e.Amount).HasColumnType("numeric(18,2)");
            entity.Property(e => e.FeeType).HasMaxLength(50);
            entity.Property(e => e.MonthFor).HasMaxLength(30);
            entity.Property(e => e.PaymentMethod).HasMaxLength(30);

            entity.HasOne(e => e.Student)
                  .WithMany(s => s.FeePayments)
                  .HasForeignKey(e => e.StudentId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        // AttendanceRecord configuration
        modelBuilder.Entity<AttendanceRecord>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.HasIndex(e => new { e.StudentId, e.Date }).IsUnique();
            entity.Property(e => e.Status).HasMaxLength(20);

            entity.HasOne(e => e.Student)
                  .WithMany(s => s.AttendanceRecords)
                  .HasForeignKey(e => e.StudentId)
                  .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(e => e.Batch)
                  .WithMany(b => b.AttendanceRecords)
                  .HasForeignKey(e => e.BatchId)
                  .OnDelete(DeleteBehavior.Cascade);
        });

        // User configuration
        modelBuilder.Entity<User>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.HasIndex(e => e.Username).IsUnique();
            entity.Property(e => e.Username).HasMaxLength(50).IsRequired();
            entity.Property(e => e.Role).HasMaxLength(20).IsRequired();
        });

        // InstituteSetting configuration
        modelBuilder.Entity<InstituteSetting>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.DefaultMonthlyFee).HasColumnType("numeric(18,2)");
        });
    }
}
