using TaskManagerAPI.Application.DTOs;
using TaskManagerAPI.Domain.Entities;
using TaskManagerAPI.Domain.Interfaces;
using TaskManagerAPI.Infrastructure.Services;

namespace TaskManagerAPI.Application.Services;

// ============================================================
// SLIDE 14 – Authentication & Authorization
// BCrypt password hashing + JWT token generation
// ============================================================
public class AuthService : IAuthService
{
    private readonly IUserRepository _userRepo;
    private readonly IJwtService _jwtService;

    public AuthService(IUserRepository userRepo, IJwtService jwtService)
    {
        _userRepo = userRepo;
        _jwtService = jwtService;
    }

    public async Task<AuthResponseDto?> LoginAsync(LoginDto dto)
    {
        var user = await _userRepo.GetByEmailAsync(dto.Email);
        if (user is null || !BCrypt.Net.BCrypt.Verify(dto.Password, user.PasswordHash))
            return null;

        return BuildResponse(user);
    }

    public async Task<AuthResponseDto> RegisterAsync(RegisterDto dto)
    {
        if (await _userRepo.ExistsAsync(dto.Email))
            throw new InvalidOperationException("Email already registered.");

        var user = new User
        {
            Username = dto.Username,
            Email = dto.Email,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password)
        };

        var created = await _userRepo.CreateAsync(user);
        return BuildResponse(created);
    }

    private AuthResponseDto BuildResponse(User user)
    {
        var (token, expiresAt) = _jwtService.GenerateToken(user);
        var refreshToken = _jwtService.GenerateRefreshToken();
        return new AuthResponseDto(token, refreshToken, user.Username, user.Email, user.Role, expiresAt);
    }
}
