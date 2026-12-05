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
            WhatsAppFeeReceiptTemplate = s.WhatsAppFeeReceiptTemplate
        };
    }
}
