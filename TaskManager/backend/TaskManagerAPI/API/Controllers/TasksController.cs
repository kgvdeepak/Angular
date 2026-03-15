using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TaskManagerAPI.Application.DTOs;
using TaskManagerAPI.Application.Services;

namespace TaskManagerAPI.API.Controllers;

// ============================================================
// SLIDE 13 – RESTful API controllers with attribute routing
// SLIDE 14 – [Authorize] with JWT, role-based authorization
// ============================================================
[ApiController]
[Route("api/[controller]")]
[Authorize]  // All endpoints require valid JWT
public class TasksController : ControllerBase
{
    private readonly ITaskService _taskService;
    public TasksController(ITaskService taskService) => _taskService = taskService;

    // Helper: extract user ID from JWT claims
    private int CurrentUserId =>
        int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)
                  ?? User.FindFirstValue("sub")
                  ?? throw new UnauthorizedAccessException());

    /// <summary>Get all tasks for the authenticated user</summary>
    [HttpGet]
    public async Task<ActionResult<IEnumerable<TaskDto>>> GetTasks()
    {
        var tasks = await _taskService.GetUserTasksAsync(CurrentUserId);
        return Ok(tasks);
    }

    /// <summary>Get a specific task by ID</summary>
    [HttpGet("{id:int}")]
    public async Task<ActionResult<TaskDto>> GetTask(int id)
    {
        var task = await _taskService.GetTaskByIdAsync(id, CurrentUserId);
        return task is null ? NotFound() : Ok(task);
    }

    /// <summary>Create a new task</summary>
    [HttpPost]
    public async Task<ActionResult<TaskDto>> CreateTask([FromBody] CreateTaskDto dto)
    {
        var task = await _taskService.CreateTaskAsync(dto, CurrentUserId);
        return CreatedAtAction(nameof(GetTask), new { id = task.Id }, task);
    }

    /// <summary>Update an existing task</summary>
    [HttpPut("{id:int}")]
    public async Task<ActionResult<TaskDto>> UpdateTask(int id, [FromBody] UpdateTaskDto dto)
    {
        var task = await _taskService.UpdateTaskAsync(id, dto, CurrentUserId);
        return task is null ? NotFound() : Ok(task);
    }

    /// <summary>Toggle task completion status</summary>
    [HttpPatch("{id:int}/toggle")]
    public async Task<ActionResult<TaskDto>> ToggleComplete(int id)
    {
        var task = await _taskService.ToggleCompleteAsync(id, CurrentUserId);
        return task is null ? NotFound() : Ok(task);
    }

    /// <summary>Delete a task</summary>
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> DeleteTask(int id)
    {
        var deleted = await _taskService.DeleteTaskAsync(id, CurrentUserId);
        return deleted ? NoContent() : NotFound();
    }
}
