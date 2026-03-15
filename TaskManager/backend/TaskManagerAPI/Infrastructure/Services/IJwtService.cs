using TaskManagerAPI.Domain.Entities;

namespace TaskManagerAPI.Infrastructure.Services;

public interface IJwtService
{
    (string Token, DateTime ExpiresAt) GenerateToken(User user);
    string GenerateRefreshToken();
    int? ValidateTokenAndGetUserId(string token);
}
