using TaskManagerAPI.Domain.Entities;

namespace TaskManagerAPI.Domain.Interfaces;

// ============================================================
// SLIDE 11 – Clean Architecture: Repository Interface
// Application layer depends on this abstraction, not EF Core
// ============================================================
public interface ITaskRepository
{
    Task<IEnumerable<TodoTask>> GetByUserIdAsync(int userId);
    Task<TodoTask?> GetByIdAsync(int id);
    Task<TodoTask> CreateAsync(TodoTask task);
    Task<TodoTask> UpdateAsync(TodoTask task);
    Task DeleteAsync(int id);
}
