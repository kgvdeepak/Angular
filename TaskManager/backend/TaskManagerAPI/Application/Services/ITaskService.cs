using TaskManagerAPI.Application.DTOs;

namespace TaskManagerAPI.Application.Services;

// ============================================================
// SLIDE 11 – Clean Architecture: Application Layer Interface
// Use cases defined as interfaces — testable and swappable
// ============================================================
public interface ITaskService
{
    Task<IEnumerable<TaskDto>> GetUserTasksAsync(int userId);
    Task<TaskDto?> GetTaskByIdAsync(int id, int userId);
    Task<TaskDto> CreateTaskAsync(CreateTaskDto dto, int userId);
    Task<TaskDto?> UpdateTaskAsync(int id, UpdateTaskDto dto, int userId);
    Task<bool> DeleteTaskAsync(int id, int userId);
    Task<TaskDto?> ToggleCompleteAsync(int id, int userId);
}
