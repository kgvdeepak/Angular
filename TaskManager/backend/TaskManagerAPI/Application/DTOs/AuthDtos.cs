using System.ComponentModel.DataAnnotations;

namespace TaskManagerAPI.Application.DTOs;

public record RegisterDto(
    [Required, MinLength(3), MaxLength(50)] string Username,
    [Required, EmailAddress] string Email,
    [Required, MinLength(6)] string Password
);

public record LoginDto(
    [Required, EmailAddress] string Email,
    [Required] string Password
);

public record AuthResponseDto(
    string Token,
    string RefreshToken,
    string Username,
    string Email,
    string Role,
    DateTime ExpiresAt
);
