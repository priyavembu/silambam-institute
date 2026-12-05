using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SilambamInstitute.Application.Common;
using SilambamInstitute.Application.DTOs;
using SilambamInstitute.Application.Interfaces;

namespace SilambamInstitute.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class SettingsController : ControllerBase
{
    private readonly ISettingsService _settingsService;

    public SettingsController(ISettingsService settingsService)
    {
        _settingsService = settingsService;
    }

    [HttpGet("public")]
    [AllowAnonymous]
    public async Task<ActionResult<ApiResponse<object>>> GetPublicInfo()
    {
        var settings = await _settingsService.GetSettingsAsync();
        return Ok(ApiResponse<object>.Ok(new
        {
            settings.InstituteName,
            settings.Tagline,
            settings.Address,
            settings.Phone,
            settings.Email,
            settings.DefaultMonthlyFee
        }));
    }

    [HttpGet]
    [Authorize]
    public async Task<ActionResult<ApiResponse<InstituteSettingDto>>> GetSettings()
    {
        var settings = await _settingsService.GetSettingsAsync();
        return Ok(ApiResponse<InstituteSettingDto>.Ok(settings));
    }

    [HttpPut]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<ApiResponse<InstituteSettingDto>>> UpdateSettings([FromBody] UpdateSettingDto request)
    {
        var settings = await _settingsService.UpdateSettingsAsync(request);
        return Ok(ApiResponse<InstituteSettingDto>.Ok(settings, "Institute settings updated successfully."));
    }
}
