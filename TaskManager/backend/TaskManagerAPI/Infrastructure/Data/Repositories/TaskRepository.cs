using Microsoft.EntityFrameworkCore;
using TaskManagerAPI.Domain.Entities;
using TaskManagerAPI.Domain.Interfaces;
using TaskManagerAPI.Infrastructure.Data;

namespace TaskManagerAPI.Infrastructure.Data.Repositories;

// ============================================================
// SLIDE 10 – EF Core: Query Optimization
// AsNoTracking for read-only, tracked for writes
// ============================================================
public class TaskRepository : ITaskRepository
{
    private readonly AppDbContext _ctx;
    public TaskRepository(AppDbContext ctx) => _ctx = ctx;

    // SLIDE 10 – AsNoTracking for read-only queries (performance)
    public async Task<IEnumerable<TodoTask>> GetByUserIdAsync(int userId) =>
        await _ctx.Tasks
            .AsNoTracking()
            .Where(t => t.UserId == userId)
            .OrderByDescending(t => t.CreatedAt)
            .ToListAsync();

    public async Task<TodoTask?> GetByIdAsync(int id) =>
        await _ctx.Tasks.FindAsync(id);

    public async Task<TodoTask> CreateAsync(TodoTask task)
    {
        _ctx.Tasks.Add(task);
        await _ctx.SaveChangesAsync();
        return task;
    }

    public async Task<TodoTask> UpdateAsync(TodoTask task)
    {
        _ctx.Tasks.Update(task);
        await _ctx.SaveChangesAsync();
        return task;
    }

    public async Task DeleteAsync(int id)
    {
        var task = await _ctx.Tasks.FindAsync(id);
        if (task is not null)
        {
            _ctx.Tasks.Remove(task);
            await _ctx.SaveChangesAsync();
        }
    }
}
