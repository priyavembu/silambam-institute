using MailKit.Net.Smtp;
using MailKit.Security;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using MimeKit;
using SilambamInstitute.Domain.Entities;
using SilambamInstitute.Infrastructure.Data;

namespace SilambamInstitute.Infrastructure.Services;

/// <summary>
/// Sends styled HTML emails via Gmail SMTP (or any SMTP server).
/// Stays completely inactive if credentials are not configured — never breaks anything.
/// </summary>
public class EmailService
{
    private readonly AppDbContext _context;
    private readonly ILogger<EmailService> _logger;

    public EmailService(AppDbContext context, ILogger<EmailService> logger)
    {
        _context = context;
        _logger = logger;
    }

    // ─────────────────────────────────────────────────────────
    // Send fee-due reminder to ONE student's parent email
    // ─────────────────────────────────────────────────────────
    public async Task<bool> SendFeeReminderAsync(int studentId, string monthLabel, decimal amount)
    {
        var student = await _context.Students.FindAsync(studentId);
        if (student == null || string.IsNullOrWhiteSpace(student.Email)) return false;

        var settings = await _context.InstituteSettings.FirstOrDefaultAsync() ?? new InstituteSetting();

        var subject = $"📢 Fee Reminder – {student.FullName} | {monthLabel} | {settings.InstituteName}";
        var body = BuildFeeReminderHtml(student, monthLabel, amount, settings);

        return await SendAsync(settings, student.Email, subject, body);
    }

    // ─────────────────────────────────────────────────────────
    // Send fee-paid receipt to student's parent email
    // ─────────────────────────────────────────────────────────
    public async Task<bool> SendFeeReceiptAsync(int feePaymentId)
    {
        var payment = await _context.FeePayments
            .Include(f => f.Student)
            .FirstOrDefaultAsync(f => f.Id == feePaymentId);

        if (payment == null || string.IsNullOrWhiteSpace(payment.Student?.Email)) return false;

        var settings = await _context.InstituteSettings.FirstOrDefaultAsync() ?? new InstituteSetting();
        var subject = $"✅ Fee Receipt – {payment.Student.FullName} | {payment.MonthFor} | {settings.InstituteName}";
        var body = BuildReceiptHtml(payment, settings);

        return await SendAsync(settings, payment.Student.Email, subject, body);
    }

    // ─────────────────────────────────────────────────────────
    // Send bulk reminders to ALL students who haven't paid
    // ─────────────────────────────────────────────────────────
    public async Task<(int sent, int failed, int skipped, bool simulated)> SendBulkFeeRemindersAsync()
    {
        var settings = await _context.InstituteSettings.FirstOrDefaultAsync() ?? new InstituteSetting();

        // Safe simulation mode — do nothing if credentials not set
        if (!settings.EmailEnabled ||
            string.IsNullOrWhiteSpace(settings.SmtpUsername) ||
            string.IsNullOrWhiteSpace(settings.SmtpPassword))
        {
            _logger.LogInformation("Email is not configured. Bulk reminder skipped (simulation mode).");
            return (0, 0, 0, true);
        }

        var monthLabel = DateTime.Now.ToString("MMMM yyyy");
        var defaultFee = settings.DefaultMonthlyFee > 0 ? settings.DefaultMonthlyFee : 1200m;

        var students = await _context.Students
            .Include(s => s.FeePayments)
            .Where(s => s.Status == "Active" && !string.IsNullOrEmpty(s.Email))
            .ToListAsync();

        var pending = students.Where(s =>
            !s.FeePayments.Any(f =>
                f.FeeType == "Monthly Tuition" &&
                f.MonthFor.Equals(monthLabel, StringComparison.OrdinalIgnoreCase)
            )
        ).ToList();

        int sent = 0, failed = 0, skipped = 0;

        foreach (var student in pending)
        {
            var fee = student.MonthlyFee > 0 ? student.MonthlyFee : defaultFee;
            var subject = $"📢 Fee Reminder – {student.FullName} | {monthLabel} | {settings.InstituteName}";
            var body = BuildFeeReminderHtml(student, monthLabel, fee, settings);

            var ok = await SendAsync(settings, student.Email!, subject, body);
            if (ok) sent++; else failed++;
        }

        skipped = students.Count - pending.Count;
        _logger.LogInformation("Bulk email reminders: sent={S}, failed={F}, skipped(already paid)={K}", sent, failed, skipped);
        return (sent, failed, skipped, false);
    }

    // ─────────────────────────────────────────────────────────
    // Core SMTP send — safe, never throws to caller
    // ─────────────────────────────────────────────────────────
    private async Task<bool> SendAsync(InstituteSetting settings, string toEmail, string subject, string htmlBody)
    {
        // Inactive if Email not enabled or credentials missing
        if (!settings.EmailEnabled ||
            string.IsNullOrWhiteSpace(settings.SmtpUsername) ||
            string.IsNullOrWhiteSpace(settings.SmtpPassword))
        {
            _logger.LogInformation("Email simulation to {To}: {Subject}", toEmail, subject);
            return false; // not live-sent
        }

        try
        {
            var message = new MimeMessage();
            message.From.Add(new MailboxAddress(settings.EmailFromName ?? settings.InstituteName, settings.SmtpUsername));
            message.To.Add(MailboxAddress.Parse(toEmail));
            message.Subject = subject;

            var builder = new BodyBuilder { HtmlBody = htmlBody };
            message.Body = builder.ToMessageBody();

            using var client = new SmtpClient();
            await client.ConnectAsync(
                settings.SmtpHost ?? "smtp.gmail.com",
                settings.SmtpPort > 0 ? settings.SmtpPort : 587,
                SecureSocketOptions.StartTls);
            await client.AuthenticateAsync(settings.SmtpUsername, settings.SmtpPassword);
            await client.SendAsync(message);
            await client.DisconnectAsync(true);

            _logger.LogInformation("Email sent to {To}: {Subject}", toEmail, subject);
            return true;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to send email to {To}: {Msg}", toEmail, ex.Message);
            return false;
        }
    }

    // ─────────────────────────────────────────────────────────
    // HTML Email Templates
    // ─────────────────────────────────────────────────────────
    private static string BuildFeeReminderHtml(
        Domain.Entities.Student student, string month, decimal amount, InstituteSetting s)
    {
        return $@"
<!DOCTYPE html>
<html>
<head><meta charset='utf-8'></head>
<body style='font-family:Arial,sans-serif;background:#f4f4f4;margin:0;padding:20px;'>
  <div style='max-width:580px;margin:0 auto;background:white;border-radius:12px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,0.1);'>
    <!-- Header -->
    <div style='background:linear-gradient(135deg,#b45309,#92400e);padding:28px 32px;text-align:center;'>
      <h1 style='color:#fef3c7;margin:0;font-size:22px;letter-spacing:1px;'>⚔️ {s.InstituteName}</h1>
      <p style='color:#fde68a;margin:6px 0 0;font-size:13px;'>{s.Tagline}</p>
    </div>
    <!-- Body -->
    <div style='padding:32px;'>
      <p style='font-size:16px;color:#374151;margin:0 0 16px;'>
        Namaskaram <strong>{student.ParentName}</strong> 🙏
      </p>
      <p style='color:#6b7280;line-height:1.6;'>
        This is a friendly reminder that the monthly training fee for
        <strong style='color:#1f2937;'>{student.FullName}</strong>
        ({student.StudentId}) is due for <strong>{month}</strong>.
      </p>

      <!-- Fee Box -->
      <div style='background:#fffbeb;border:2px solid #d97706;border-radius:10px;padding:20px;margin:24px 0;text-align:center;'>
        <p style='margin:0 0 6px;color:#78350f;font-size:13px;text-transform:uppercase;letter-spacing:1px;'>Amount Due</p>
        <p style='margin:0;font-size:34px;font-weight:bold;color:#92400e;'>₹{amount:N0}</p>
        <p style='margin:6px 0 0;color:#78350f;font-size:13px;'>Due by {s.FeeDueDay}{GetDaySuffix(s.FeeDueDay)} of this month</p>
      </div>

      <p style='color:#6b7280;font-size:14px;'>
        Please pay at the academy or via UPI. For any questions, contact us at
        <a href='tel:{s.Phone}' style='color:#d97706;'>{s.Phone}</a>.
      </p>
      <p style='color:#9ca3af;font-size:12px;margin-top:24px;'>
        வீரத்தமிழர் பாரம்பரிய தற்காப்புக் கலைக் கழகம் • {s.Address}
      </p>
    </div>
    <!-- Footer -->
    <div style='background:#1f2937;padding:16px 32px;text-align:center;'>
      <p style='color:#9ca3af;font-size:11px;margin:0;'>
        This is an automated notification from {s.InstituteName} Management System.
      </p>
    </div>
  </div>
</body>
</html>";
    }

    private static string BuildReceiptHtml(FeePayment payment, InstituteSetting s)
    {
        var student = payment.Student!;
        return $@"
<!DOCTYPE html>
<html>
<head><meta charset='utf-8'></head>
<body style='font-family:Arial,sans-serif;background:#f4f4f4;margin:0;padding:20px;'>
  <div style='max-width:580px;margin:0 auto;background:white;border-radius:12px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,0.1);'>
    <div style='background:linear-gradient(135deg,#065f46,#047857);padding:28px 32px;text-align:center;'>
      <h1 style='color:#ecfdf5;margin:0;font-size:22px;letter-spacing:1px;'>✅ Payment Confirmed</h1>
      <p style='color:#a7f3d0;margin:6px 0 0;font-size:13px;'>{s.InstituteName}</p>
    </div>
    <div style='padding:32px;'>
      <p style='font-size:16px;color:#374151;margin:0 0 16px;'>
        Namaskaram <strong>{student.ParentName}</strong> 🙏
      </p>
      <p style='color:#6b7280;line-height:1.6;'>
        We have received the fee payment for <strong style='color:#1f2937;'>{student.FullName}</strong>.
        Thank you! 🙏
      </p>
      <div style='background:#ecfdf5;border:2px solid #10b981;border-radius:10px;padding:20px;margin:24px 0;'>
        <table style='width:100%;font-size:14px;'>
          <tr><td style='color:#6b7280;padding:4px 0;'>Receipt No</td><td style='font-weight:bold;color:#1f2937;text-align:right;'>{payment.ReceiptNumber}</td></tr>
          <tr><td style='color:#6b7280;padding:4px 0;'>Student ID</td><td style='font-weight:bold;color:#1f2937;text-align:right;'>{student.StudentId}</td></tr>
          <tr><td style='color:#6b7280;padding:4px 0;'>Month</td><td style='font-weight:bold;color:#1f2937;text-align:right;'>{payment.MonthFor}</td></tr>
          <tr><td style='color:#6b7280;padding:4px 0;'>Type</td><td style='font-weight:bold;color:#1f2937;text-align:right;'>{payment.FeeType}</td></tr>
          <tr><td style='color:#6b7280;padding:4px 0;'>Method</td><td style='font-weight:bold;color:#1f2937;text-align:right;'>{payment.PaymentMethod}</td></tr>
          <tr><td style='color:#6b7280;padding:8px 0 0;font-size:16px;font-weight:bold;'>Amount Paid</td>
              <td style='font-weight:bold;color:#059669;text-align:right;font-size:20px;'>₹{payment.Amount:N0}</td></tr>
        </table>
      </div>
      <p style='color:#9ca3af;font-size:12px;'>
        {s.Address} • {s.Phone}
      </p>
    </div>
    <div style='background:#1f2937;padding:16px 32px;text-align:center;'>
      <p style='color:#9ca3af;font-size:11px;margin:0;'>Automated receipt from {s.InstituteName} Management System.</p>
    </div>
  </div>
</body>
</html>";
    }

    private static string GetDaySuffix(int day) => day switch
    {
        1 or 21 or 31 => "st",
        2 or 22 => "nd",
        3 or 23 => "rd",
        _ => "th"
    };
}
