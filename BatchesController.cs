using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SilambamInstitute.Application.Common;
using SilambamInstitute.Application.DTOs;
using SilambamInstitute.Application.Interfaces;

namespace SilambamInstitute.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class BatchesController : ControllerBase
{
    private readonly IBatchService _batchService;

    public BatchesController(IBatchService batchService)
    {
        _batchService = batchService;
    }

    [HttpGet]
    [AllowAnonymous]
    public async Task<ActionResult<ApiResponse<List<BatchDto>>>> GetAll()
    {
        var batches = await _batchService.GetAllBatchesAsync();
        return Ok(ApiResponse<List<BatchDto>>.Ok(batches));
    }

    [HttpGet("{id}")]
    [Authorize]
    public async Task<ActionResult<ApiResponse<BatchDto>>> GetById(int id)
    {
        var batch = await _batchService.GetByIdAsync(id);
        return Ok(ApiResponse<BatchDto>.Ok(batch));
    }

    [HttpPost]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<ApiResponse<BatchDto>>> Create([FromBody] CreateBatchDto request)
    {
        var batch = await _batchService.CreateBatchAsync(request);
        return CreatedAtAction(nameof(GetById), new { id = batch.Id }, ApiResponse<BatchDto>.Ok(batch, "Batch created successfully."));
    }

    [HttpPut("{id}")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<ApiResponse<BatchDto>>> Update(int id, [FromBody] UpdateBatchDto request)
    {
        var batch = await _batchService.UpdateBatchAsync(id, request);
        return Ok(ApiResponse<BatchDto>.Ok(batch, "Batch updated successfully."));
    }

    [HttpDelete("{id}")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<ApiResponse<bool>>> Delete(int id)
    {
        var result = await _batchService.DeleteBatchAsync(id);
        return Ok(ApiResponse<bool>.Ok(result, "Batch deleted successfully."));
    }
}
