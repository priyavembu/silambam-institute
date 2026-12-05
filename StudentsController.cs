using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SilambamInstitute.Application.Common;
using SilambamInstitute.Application.DTOs;
using SilambamInstitute.Application.Interfaces;

namespace SilambamInstitute.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class StudentsController : ControllerBase
{
    private readonly IStudentService _studentService;

    public StudentsController(IStudentService studentService)
    {
        _studentService = studentService;
    }

    /// <summary>
    /// Public student registration form endpoint - saves directly into DB without authentication
    /// </summary>
    [HttpPost("public-register")]
    [AllowAnonymous]
    public async Task<ActionResult<ApiResponse<StudentDto>>> PublicRegister([FromBody] CreateStudentDto request)
    {
        var student = await _studentService.CreateStudentAsync(request, isPublicRegistration: true);
        return Ok(ApiResponse<StudentDto>.Ok(student, "Registration submitted successfully! Welcome to Silambam Academy."));
    }

    [HttpGet]
    [Authorize]
    public async Task<ActionResult<ApiResponse<PagedResult<StudentDto>>>> GetAll([FromQuery] StudentFilterDto filter)
    {
        var result = await _studentService.GetStudentsAsync(filter);
        return Ok(ApiResponse<PagedResult<StudentDto>>.Ok(result));
    }

    [HttpGet("{id}")]
    [Authorize]
    public async Task<ActionResult<ApiResponse<StudentDto>>> GetById(int id)
    {
        var student = await _studentService.GetByIdAsync(id);
        return Ok(ApiResponse<StudentDto>.Ok(student));
    }

    [HttpPost]
    [Authorize]
    public async Task<ActionResult<ApiResponse<StudentDto>>> Create([FromBody] CreateStudentDto request)
    {
        var student = await _studentService.CreateStudentAsync(request, isPublicRegistration: false);
        return CreatedAtAction(nameof(GetById), new { id = student.Id }, ApiResponse<StudentDto>.Ok(student, "Student enrolled successfully."));
    }

    [HttpPut("{id}")]
    [Authorize]
    public async Task<ActionResult<ApiResponse<StudentDto>>> Update(int id, [FromBody] UpdateStudentDto request)
    {
        var student = await _studentService.UpdateStudentAsync(id, request);
        return Ok(ApiResponse<StudentDto>.Ok(student, "Student updated successfully."));
    }

    [HttpPut("{id}/deactivate")]
    [Authorize]
    public async Task<ActionResult<ApiResponse<bool>>> Deactivate(int id)
    {
        var result = await _studentService.DeactivateStudentAsync(id);
        return Ok(ApiResponse<bool>.Ok(result, "Student deactivated."));
    }

    [HttpPut("{id}/activate")]
    [Authorize]
    public async Task<ActionResult<ApiResponse<bool>>> Activate(int id)
    {
        var result = await _studentService.ActivateStudentAsync(id);
        return Ok(ApiResponse<bool>.Ok(result, "Student activated."));
    }

    [HttpGet("by-batch/{batchId}")]
    [Authorize]
    public async Task<ActionResult<ApiResponse<List<StudentDto>>>> GetByBatch(int batchId)
    {
        var students = await _studentService.GetStudentsByBatchAsync(batchId);
        return Ok(ApiResponse<List<StudentDto>>.Ok(students));
    }
}
