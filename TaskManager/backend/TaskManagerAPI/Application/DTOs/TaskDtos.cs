using System.ComponentModel.DataAnnotations;
using TaskManagerAPI.Domain.Entities;

namespace TaskManagerAPI.Application.DTOs;

// ============================================================
// SLIDE 11 – Clean Architecture: Application Layer DTOs
// Data transfer objects — isolate domain from presentation
// ============================================================
public record TaskDto(
    int Id,
    string Title,
    string Description,
    bool IsCompleted,
    Priority Priority,
    DateTime DueDate,
    DateTime CreatedAt,
    DateTime? UpdatedAt
);

public record CreateTaskDto(
    [Required, MinLength(3), MaxLength(200)] string Title,
    [MaxLength(1000)] string Description,
    Priority Priority,
    DateTime DueDate
);

public record UpdateTaskDto(
    [Required, MinLength(3), MaxLength(200)] string Title,
    [MaxLength(1000)] string Description,
    Priority Priority,
    DateTime DueDate,
    bool IsCompleted
);
