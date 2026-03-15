namespace TaskManagerAPI.Domain.Entities;

// ============================================================
// SLIDE 11 – Clean Architecture: Domain Layer
// Business rules live here — no framework dependencies
// ============================================================
public class TodoTask
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public bool IsCompleted { get; set; }
    public Priority Priority { get; set; } = Priority.Medium;
    public DateTime DueDate { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? UpdatedAt { get; set; }

    // Foreign key
    public int UserId { get; set; }
    public User? User { get; set; }

    // Domain method — business logic stays in the entity
    public void MarkComplete() => IsCompleted = true;
    public void UpdateDetails(string title, string description, Priority priority, DateTime dueDate)
    {
        Title = title;
        Description = description;
        Priority = priority;
        DueDate = dueDate;
        UpdatedAt = DateTime.UtcNow;
    }
}

public enum Priority { Low = 1, Medium = 2, High = 3 }
