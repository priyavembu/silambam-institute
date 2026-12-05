using Microsoft.EntityFrameworkCore;
using SilambamInstitute.Application.DTOs;
using SilambamInstitute.Application.Interfaces;
using SilambamInstitute.Domain.Entities;
using SilambamInstitute.Infrastructure.Data;

namespace SilambamInstitute.Infrastructure.Services;

public class SettingsService : ISettingsService
{
    private readonly AppDbContext _context;

    public SettingsService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<InstituteSettingDto> GetSettingsAsync()
    {
        var settings = await _context.InstituteSettings.FirstOrDefaultAsync();
        if (settings == null)
        {
            settings = new InstituteSetting();
            _context.InstituteSettings.Add(settings);
            await _context.SaveChangesAsync();
        }

        return MapToDto(settings);
    }

    public async Task<InstituteSettingDto> UpdateSettingsAsync(UpdateSettingDto request)
    {
        var settings = await _context.InstituteSettings.FirstOrDefaultAsync();
        if (settings == null)
        {
            settings = new InstituteSetting();
            _context.InstituteSettings.Add(settings);
        }

        settings.InstituteName = request.InstituteName.Trim();
        settings.Tagline = request.Tagline.Trim();
        settings.Address = request.Address.Trim();
        settings.Phone = request.Phone.Trim();
        settings.Email = request.Email?.Trim() ?? string.Empty;
        settings.FeeDueDay = request.FeeDueDay;
        settings.DefaultMonthlyFee = request.DefaultMonthlyFee;

        settings.WhatsAppEnabled = request.WhatsAppEnabled;
        settings.WhatsAppPhoneNumberId = request.WhatsAppPhoneNumberId?.Trim();
        
        // Only update token if not masked/blank
        if (!string.IsNullOrWhiteSpace(request.WhatsAppAccessToken) && !request.WhatsAppAccessToken.Contains("***"))
        {
            settings.WhatsAppAccessToken = request.WhatsAppAccessToken.Trim();
        }

        settings.WhatsAppBusinessAccountId = request.WhatsAppBusinessAccountId?.Trim();
        settings.WhatsAppFeeReminderTemplate = request.WhatsAppFeeReminderTemplate?.Trim();
        settings.WhatsAppFeeReceiptTemplate = request.WhatsAppFeeReceiptTemplate?.Trim();

        settings.EmailEnabled = request.EmailEnabled;
        settings.SmtpHost = string.IsNullOrWhiteSpace(request.SmtpHost) ? "smtp.gmail.com" : request.SmtpHost.Trim();
        settings.SmtpPort = request.SmtpPort > 0 ? request.SmtpPort : 587;
        settings.SmtpUsername = request.SmtpUsername?.Trim();
        if (!string.IsNullOrWhiteSpace(request.SmtpPassword) && !request.SmtpPassword.Contains("***"))
        {
            settings.SmtpPassword = request.SmtpPassword.Trim();
        }
        settings.EmailFromName = request.EmailFromName?.Trim();

        settings.AutoReminderEnabled = request.AutoReminderEnabled;
        settings.ReminderDayOfMonth = request.ReminderDayOfMonth is >= 1 and <= 28 ? request.ReminderDayOfMonth : 1;

        settings.UpiId = request.UpiId?.Trim();
        settings.UpiPayeeName = string.IsNullOrWhiteSpace(request.UpiPayeeName) ? settings.InstituteName : request.UpiPayeeName.Trim();

        settings.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();
        return MapToDto(settings);
    }

    private static InstituteSettingDto MapToDto(InstituteSetting s)
    {
        // Mask access token for security
        var maskedToken = string.IsNullOrEmpty(s.WhatsAppAccessToken) 
            ? null 
            : (s.WhatsAppAccessToken.Length > 8 
                ? $"{s.WhatsAppAccessToken[..4]}...{s.WhatsAppAccessToken[^4..]}" 
                : "********");

        return new InstituteSettingDto
        {
            Id = s.Id,
            InstituteName = s.InstituteName,
            Tagline = s.Tagline,
            Address = s.Address,
            Phone = s.Phone,
            Email = s.Email,
            FeeDueDay = s.FeeDueDay,
            DefaultMonthlyFee = s.DefaultMonthlyFee,
            WhatsAppEnabled = s.WhatsAppEnabled,
            WhatsAppPhoneNumberId = s.WhatsAppPhoneNumberId,
            WhatsAppAccessToken = maskedToken,
            WhatsAppBusinessAccountId = s.WhatsAppBusinessAccountId,
            WhatsAppFeeReminderTemplate = s.WhatsAppFeeReminderTemplate,
            WhatsAppFeeReceiptTemplate = s.WhatsAppFeeReceiptTemplate,
            EmailEnabled = s.EmailEnabled,
            SmtpHost = s.SmtpHost,
            SmtpPort = s.SmtpPort,
            SmtpUsername = s.SmtpUsername,
            SmtpPasswordSet = !string.IsNullOrEmpty(s.SmtpPassword),
            EmailFromName = s.EmailFromName,
            AutoReminderEnabled = s.AutoReminderEnabled,
            ReminderDayOfMonth = s.ReminderDayOfMonth,
            UpiId = s.UpiId,
            UpiPayeeName = s.UpiPayeeName
        };
    }
}
