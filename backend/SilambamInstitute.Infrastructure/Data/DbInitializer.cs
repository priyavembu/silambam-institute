using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using Npgsql;
using SilambamInstitute.Domain.Common;
using SilambamInstitute.Domain.Entities;

namespace SilambamInstitute.Infrastructure.Data;

public static class DbInitializer
{
    public static async Task InitializeDatabaseAsync(AppDbContext context, string connectionString, ILogger logger)
    {
        try
        {
            logger.LogInformation("Checking and preparing PostgreSQL database...");

            // 1. Ensure the PostgreSQL database itself exists
            await EnsureDatabaseCreatedAsync(connectionString, logger);

            // 2. Ensure EF Core schema exists
            await context.Database.EnsureCreatedAsync();

            // 3. Auto-add any new columns with ALTER TABLE ... ADD COLUMN IF NOT EXISTS
            await EnsureColumnsExistAsync(context, logger);

            // 4. Seed initial default data
            await SeedDataAsync(context, logger);

            logger.LogInformation("Database initialized and verified successfully!");
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "An error occurred during database initialization: {Message}", ex.Message);
            throw;
        }
    }

    private static async Task EnsureDatabaseCreatedAsync(string connectionString, ILogger logger)
    {
        var builder = new NpgsqlConnectionStringBuilder(connectionString);
        var targetDb = builder.Database;

        if (string.IsNullOrWhiteSpace(targetDb)) return;

        // Connect to master 'postgres' database to check/create the target database
        var masterBuilder = new NpgsqlConnectionStringBuilder(connectionString)
        {
            Database = "postgres"
        };

        try
        {
            await using var connection = new NpgsqlConnection(masterBuilder.ConnectionString);
            await connection.OpenAsync();

            var checkCmd = new NpgsqlCommand($"SELECT 1 FROM pg_database WHERE datname = @dbName;", connection);
            checkCmd.Parameters.AddWithValue("dbName", targetDb);
            var exists = (await checkCmd.ExecuteScalarAsync()) != null;

            if (!exists)
            {
                logger.LogInformation("Database '{TargetDb}' not found. Creating it automatically...", targetDb);
                var createCmd = new NpgsqlCommand($"CREATE DATABASE \"{targetDb}\";", connection);
                await createCmd.ExecuteNonQueryAsync();
                logger.LogInformation("Database '{TargetDb}' created successfully.", targetDb);
            }
        }
        catch (Exception ex)
        {
            logger.LogWarning("Could not verify/create database via postgres system db ({Message}). Proceeding with direct connection.", ex.Message);
        }
    }

    private static async Task EnsureColumnsExistAsync(AppDbContext context, ILogger logger)
    {
        // Execute idempotent column alterations to satisfy requirement of auto-adding columns without dotnet ef
        var migrationSql = @"
            -- Students columns
            ALTER TABLE ""Students"" ADD COLUMN IF NOT EXISTS ""Notes"" text;
            ALTER TABLE ""Students"" ADD COLUMN IF NOT EXISTS ""Community"" text;
            ALTER TABLE ""Students"" ADD COLUMN IF NOT EXISTS ""Education"" text;
            ALTER TABLE ""Students"" ADD COLUMN IF NOT EXISTS ""Email"" text;
            ALTER TABLE ""Students"" ADD COLUMN IF NOT EXISTS ""PhotoUrl"" text;
            ALTER TABLE ""Students"" ADD COLUMN IF NOT EXISTS ""BodyScars"" text;
            ALTER TABLE ""Students"" ADD COLUMN IF NOT EXISTS ""IdentificationMarks"" text;
            ALTER TABLE ""Students"" ADD COLUMN IF NOT EXISTS ""PreviousExperience"" text;
            ALTER TABLE ""Students"" ADD COLUMN IF NOT EXISTS ""ExperienceDuration"" text;
            ALTER TABLE ""Students"" ADD COLUMN IF NOT EXISTS ""TrainingCategory"" text DEFAULT 'Traditional Silambam';
            ALTER TABLE ""Students"" ADD COLUMN IF NOT EXISTS ""PreferredTiming"" text;
            ALTER TABLE ""Students"" ADD COLUMN IF NOT EXISTS ""RulesAgreed"" boolean DEFAULT true;
            ALTER TABLE ""Students"" ADD COLUMN IF NOT EXISTS ""AlternatePhone"" text;
            ALTER TABLE ""Students"" ADD COLUMN IF NOT EXISTS ""EmergencyContactName"" text;
            ALTER TABLE ""Students"" ADD COLUMN IF NOT EXISTS ""EmergencyContactPhone"" text;
            ALTER TABLE ""Students"" ADD COLUMN IF NOT EXISTS ""AadharNumber"" text;
            ALTER TABLE ""Students"" ADD COLUMN IF NOT EXISTS ""BirthCertificateNumber"" text;
            ALTER TABLE ""Students"" ADD COLUMN IF NOT EXISTS ""MonthlyFee"" numeric NOT NULL DEFAULT 1200;
            ALTER TABLE ""Students"" ADD COLUMN IF NOT EXISTS ""UpdatedAt"" timestamp with time zone;


            -- Batches columns
            ALTER TABLE ""Batches"" ADD COLUMN IF NOT EXISTS ""InstructorName"" text;
            ALTER TABLE ""Batches"" ADD COLUMN IF NOT EXISTS ""IsActive"" boolean DEFAULT true;

            -- FeePayments columns
            ALTER TABLE ""FeePayments"" ADD COLUMN IF NOT EXISTS ""Notes"" text;
            ALTER TABLE ""FeePayments"" ADD COLUMN IF NOT EXISTS ""ReceivedBy"" text;
            ALTER TABLE ""FeePayments"" ADD COLUMN IF NOT EXISTS ""ReceiptSent"" boolean DEFAULT false;
            ALTER TABLE ""FeePayments"" ADD COLUMN IF NOT EXISTS ""ReceiptSentAt"" timestamp with time zone;
            ALTER TABLE ""FeePayments"" ADD COLUMN IF NOT EXISTS ""ReceiptSentStatus"" text;
            ALTER TABLE ""FeePayments"" ADD COLUMN IF NOT EXISTS ""PaymentStatus"" text DEFAULT 'Verified';
            ALTER TABLE ""FeePayments"" ADD COLUMN IF NOT EXISTS ""TransactionReference"" text;

            -- AttendanceRecords columns
            ALTER TABLE ""AttendanceRecords"" ADD COLUMN IF NOT EXISTS ""Remarks"" text;

            -- InstituteSettings columns
            ALTER TABLE ""InstituteSettings"" ADD COLUMN IF NOT EXISTS ""WhatsAppEnabled"" boolean DEFAULT false;
            ALTER TABLE ""InstituteSettings"" ADD COLUMN IF NOT EXISTS ""WhatsAppPhoneNumberId"" text;
            ALTER TABLE ""InstituteSettings"" ADD COLUMN IF NOT EXISTS ""WhatsAppAccessToken"" text;
            ALTER TABLE ""InstituteSettings"" ADD COLUMN IF NOT EXISTS ""WhatsAppBusinessAccountId"" text;
            ALTER TABLE ""InstituteSettings"" ADD COLUMN IF NOT EXISTS ""WhatsAppFeeReminderTemplate"" text;
            ALTER TABLE ""InstituteSettings"" ADD COLUMN IF NOT EXISTS ""WhatsAppFeeReceiptTemplate"" text;
            ALTER TABLE ""InstituteSettings"" ADD COLUMN IF NOT EXISTS ""EmailEnabled"" boolean DEFAULT false;
            ALTER TABLE ""InstituteSettings"" ADD COLUMN IF NOT EXISTS ""SmtpHost"" text DEFAULT 'smtp.gmail.com';
            ALTER TABLE ""InstituteSettings"" ADD COLUMN IF NOT EXISTS ""SmtpPort"" integer DEFAULT 587;
            ALTER TABLE ""InstituteSettings"" ADD COLUMN IF NOT EXISTS ""SmtpUsername"" text;
            ALTER TABLE ""InstituteSettings"" ADD COLUMN IF NOT EXISTS ""SmtpPassword"" text;
            ALTER TABLE ""InstituteSettings"" ADD COLUMN IF NOT EXISTS ""EmailFromName"" text;
            ALTER TABLE ""InstituteSettings"" ADD COLUMN IF NOT EXISTS ""AutoReminderEnabled"" boolean DEFAULT false;
            ALTER TABLE ""InstituteSettings"" ADD COLUMN IF NOT EXISTS ""ReminderDayOfMonth"" integer DEFAULT 1;
            ALTER TABLE ""InstituteSettings"" ADD COLUMN IF NOT EXISTS ""UpiId"" text DEFAULT 'veerasilambam@okicici';
            ALTER TABLE ""InstituteSettings"" ADD COLUMN IF NOT EXISTS ""UpiPayeeName"" text DEFAULT 'Veera Silambam Academy';
        ";

        try
        {
            await context.Database.ExecuteSqlRawAsync(migrationSql);
            logger.LogInformation("Schema columns verified and updated with IF NOT EXISTS.");
        }
        catch (Exception ex)
        {
            logger.LogWarning("Column check notice: {Message}", ex.Message);
        }
    }

    private static async Task SeedDataAsync(AppDbContext context, ILogger logger)
    {
        // 1. Seed Roles & Default Admin User (admin / Admin@123)
        if (!await context.Users.AnyAsync(u => u.Username == "admin"))
        {
            var adminUser = new User
            {
                Username = "admin",
                FullName = "Academy Master Admin",
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("Admin@123"),
                Role = "Admin",
                Email = "admin@silambam.local",
                Phone = "+91 98765 43210",
                IsActive = true,
                CreatedAt = DateTime.UtcNow
            };
            context.Users.Add(adminUser);
            logger.LogInformation("Seeded default admin user: 'admin' / 'Admin@123'.");
        }

        // 2. Seed Default Institute Settings
        if (!await context.InstituteSettings.AnyAsync())
        {
            var settings = new InstituteSetting
            {
                Id = 1,
                InstituteName = "Veera Silambam Academy",
                Tagline = "Traditional Tamil Martial Arts & Weapon Training Center",
                Address = "12/4 East Car Street, Tirunelveli, Tamil Nadu 627006",
                Phone = "+91 98765 43210",
                Email = "contact@veerasilambam.in",
                FeeDueDay = 5,
                DefaultMonthlyFee = 1200m,
                WhatsAppEnabled = false,
                WhatsAppFeeReminderTemplate = "fee_reminder",
                WhatsAppFeeReceiptTemplate = "fee_receipt",
                UpdatedAt = DateTime.UtcNow
            };
            context.InstituteSettings.Add(settings);
            logger.LogInformation("Seeded default institute settings.");
        }

        // 3. Seed Default Batches if empty
        if (!await context.Batches.AnyAsync())
        {
            var batch1 = new Batch
            {
                Name = "Morning Warriors (Mon, Wed, Fri)",
                Schedule = "Mon, Wed, Fri",
                TimeSlot = "06:00 AM - 07:30 AM",
                MaxCapacity = 30,
                InstructorName = "Master Saravanan (Black Belt)",
                IsActive = true
            };

            var batch2 = new Batch
            {
                Name = "Evening Champions (Mon, Wed, Fri)",
                Schedule = "Mon, Wed, Fri",
                TimeSlot = "05:30 PM - 07:00 PM",
                MaxCapacity = 30,
                InstructorName = "Master Saravanan (Black Belt)",
                IsActive = true
            };

            var batch3 = new Batch
            {
                Name = "Weekend Intensive Batch (Sat & Sun)",
                Schedule = "Sat, Sun",
                TimeSlot = "07:00 AM - 09:30 AM",
                MaxCapacity = 25,
                InstructorName = "Trainer Karthik",
                IsActive = true
            };

            context.Batches.AddRange(batch1, batch2, batch3);
            await context.SaveChangesAsync();
            logger.LogInformation("Seeded 3 default training batches.");
        }

        // 4. Seed initial sample students so charts and lists are demonstrable
        if (!await context.Students.AnyAsync())
        {
            var batch1 = await context.Batches.FirstOrDefaultAsync(b => b.Name.Contains("Morning")) ?? await context.Batches.FirstOrDefaultAsync();
            var batch2 = await context.Batches.FirstOrDefaultAsync(b => b.Name.Contains("Evening")) ?? batch1;
            var batch3 = await context.Batches.FirstOrDefaultAsync(b => b.Name.Contains("Weekend")) ?? batch1;
                var s1 = new Student
                {
                    StudentId = "SIL-2026-0001",
                    FullName = "Kavin Kumar",
                    Gender = "Male",
                    DateOfBirth = new DateTime(2012, 5, 15, 0, 0, 0, DateTimeKind.Utc),
                    BloodGroup = "O+",
                    HeightCm = 152,
                    WeightKg = 44,
                    Community = "OBC",
                    ParentName = "S. Kumaravel",
                    Phone = "+919841012345",
                    AlternatePhone = "+919841054321",
                    EmergencyContactName = "S. Kumaravel",
                    EmergencyContactPhone = "+919841012345",
                    Address = "45 Amman Sannathi St, Tirunelveli",
                    JoiningDate = DateTime.UtcNow.AddMonths(-5),
                    BatchId = batch1.Id,
                    BeltLevel = BeltLevels.YellowAndGreen,
                    Status = "Active",
                    MonthlyFee = 1200m,
                    Notes = "Dedicated stick rotation and footwork"
                };

                var s2 = new Student
                {
                    StudentId = "SIL-2026-0002",
                    FullName = "Meenakshi Sundaram",
                    Gender = "Female",
                    DateOfBirth = new DateTime(2014, 8, 20, 0, 0, 0, DateTimeKind.Utc),
                    BloodGroup = "B+",
                    HeightCm = 140,
                    WeightKg = 36,
                    Community = "General",
                    ParentName = "M. Sundar",
                    Phone = "+919789012345",
                    EmergencyContactName = "M. Sundar",
                    EmergencyContactPhone = "+919789012345",
                    Address = "18 North Street, Palayamkottai",
                    JoiningDate = DateTime.UtcNow.AddMonths(-3),
                    BatchId = batch2.Id,
                    BeltLevel = BeltLevels.Yellow,
                    Status = "Active",
                    MonthlyFee = 1000m, // Concession rate
                    Notes = "Fast learner in Maankombu footwork"
                };

                var s3 = new Student
                {
                    StudentId = "SIL-2026-0003",
                    FullName = "Dhanush Raj",
                    Gender = "Male",
                    DateOfBirth = new DateTime(2010, 2, 10, 0, 0, 0, DateTimeKind.Utc),
                    BloodGroup = "A+",
                    HeightCm = 165,
                    WeightKg = 56,
                    Community = "BC",
                    ParentName = "V. Rajan",
                    Phone = "+919940012345",
                    EmergencyContactName = "V. Rajan",
                    EmergencyContactPhone = "+919940012345",
                    Address = "72 High Ground Rd, Tirunelveli",
                    JoiningDate = DateTime.UtcNow.AddMonths(-8),
                    BatchId = batch1.Id,
                    BeltLevel = BeltLevels.GreenAndBlue,
                    Status = "Active",
                    MonthlyFee = 1500m, // Advanced weapon training
                    Notes = "Preparing for State Championship"
                };


                context.Students.AddRange(s1, s2, s3);
                await context.SaveChangesAsync();

                // Seed some fee payments for the past months so 6-month chart looks great
                var now = DateTime.UtcNow;
                var payments = new List<FeePayment>();
                for (int m = 5; m >= 0; m--)
                {
                    var pMonth = now.AddMonths(-m);
                    var monthStr = pMonth.ToString("MMMM yyyy");

                    payments.Add(new FeePayment
                    {
                        StudentId = s1.Id,
                        ReceiptNumber = $"REC-{pMonth.Year}-{1000 + m * 3 + 1}",
                        Amount = 1200m,
                        FeeType = "Monthly Tuition",
                        PaymentDate = new DateTime(pMonth.Year, pMonth.Month, 4, 10, 0, 0, DateTimeKind.Utc),
                        MonthFor = monthStr,
                        PaymentMethod = "UPI",
                        ReceivedBy = "admin"
                    });

                    payments.Add(new FeePayment
                    {
                        StudentId = s3.Id,
                        ReceiptNumber = $"REC-{pMonth.Year}-{1000 + m * 3 + 2}",
                        Amount = 1200m,
                        FeeType = "Monthly Tuition",
                        PaymentDate = new DateTime(pMonth.Year, pMonth.Month, 5, 11, 30, 0, DateTimeKind.Utc),
                        MonthFor = monthStr,
                        PaymentMethod = "Cash",
                        ReceivedBy = "admin"
                    });
                }

                // Add admission fee for s2
                payments.Add(new FeePayment
                {
                    StudentId = s2.Id,
                    ReceiptNumber = $"REC-{now.Year}-1099",
                    Amount = 1500m,
                    FeeType = "Admission Fee",
                    PaymentDate = now.AddDays(-10),
                    MonthFor = now.ToString("MMMM yyyy"),
                    PaymentMethod = "UPI",
                    ReceivedBy = "admin"
                });

                context.FeePayments.AddRange(payments);

                // Seed sample attendance for today and yesterday
                var today = DateTime.UtcNow.Date;
                context.AttendanceRecords.AddRange(
                    new AttendanceRecord { StudentId = s1.Id, BatchId = batch1.Id, Date = today, Status = "Present" },
                    new AttendanceRecord { StudentId = s3.Id, BatchId = batch1.Id, Date = today, Status = "Present" },
                    new AttendanceRecord { StudentId = s2.Id, BatchId = batch2.Id, Date = today, Status = "Present" }
                );

                await context.SaveChangesAsync();
                logger.LogInformation("Seeded sample students, payments, and attendance records.");
            }

        await context.SaveChangesAsync();
    }
}
