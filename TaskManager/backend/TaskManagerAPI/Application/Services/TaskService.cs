using TaskManagerAPI.Application.DTOs;
using TaskManagerAPI.Domain.Entities;
using TaskManagerAPI.Domain.Interfaces;

namespace TaskManagerAPI.Application.Services;

// ============================================================
// SLIDE 11 – Clean Architecture: Application Layer (Use Cases)
// Business logic orchestration — no framework code here
// ============================================================
public class TaskService : ITaskService
{
    private readonly ITaskRepository _taskRepo;

    public TaskService(ITaskRepository taskRepo) => _taskRepo = taskRepo;

    public async Task<IEnumerable<TaskDto>> GetUserTasksAsync(int userId)
    {
        var tasks = await _taskRepo.GetByUserIdAsync(userId);
        return tasks.Select(MapToDto);
    }

    public async Task<TaskDto?> GetTaskByIdAsync(int id, int userId)
    {
        var task = await _taskRepo.GetByIdAsync(id);
        return task is null || task.UserId != userId ? null : MapToDto(task);
    }

    public async Task<TaskDto> CreateTaskAsync(CreateTaskDto dto, int userId)
    {
        var task = new TodoTask
        {
            Title = dto.Title,
            Description = dto.Description,
            Priority = dto.Priority,
            DueDate = dto.DueDate,
            UserId = userId
        };
        var created = await _taskRepo.CreateAsync(task);
        return MapToDto(created);
    }

    public async Task<TaskDto?> UpdateTaskAsync(int id, UpdateTaskDto dto, int userId)
    {
        var task = await _taskRepo.GetByIdAsync(id);
        if (task is null || task.UserId != userId) return null;

        task.UpdateDetails(dto.Title, dto.Description, dto.Priority, dto.DueDate);
        task.IsCompleted = dto.IsCompleted;
        var updated = await _taskRepo.UpdateAsync(task);
        return MapToDto(updated);
    }

    public async Task<bool> DeleteTaskAsync(int id, int userId)
    {
        var task = await _taskRepo.GetByIdAsync(id);
        if (task is null || task.UserId != userId) return false;
        await _taskRepo.DeleteAsync(id);
        return true;
    }

    public async Task<TaskDto?> ToggleCompleteAsync(int id, int userId)
    {
        var task = await _taskRepo.GetByIdAsync(id);
        if (task is null || task.UserId != userId) return null;
        task.IsCompleted = !task.IsCompleted;
        task.UpdatedAt = DateTime.UtcNow;
        var updated = await _taskRepo.UpdateAsync(task);
        return MapToDto(updated);
    }

    private static TaskDto MapToDto(TodoTask t) => new(
        t.Id, t.Title, t.Description, t.IsCompleted,
        t.Priority, t.DueDate, t.CreatedAt, t.UpdatedAt
    );
}
