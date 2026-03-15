using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using TaskManagerAPI.API.Middleware;
using TaskManagerAPI.Application.Services;
using TaskManagerAPI.Domain.Interfaces;
using TaskManagerAPI.Infrastructure.Data;
using TaskManagerAPI.Infrastructure.Data.Repositories;
using TaskManagerAPI.Infrastructure.Services;

var builder = WebApplication.CreateBuilder(args);

// ============================================================
// SLIDE 9 – ASP.NET Core Middleware Pipeline configuration
// Services registered here — order of middleware MATTERS
// ============================================================

// Controllers + Swagger/OpenAPI (SLIDE 11 – Presentation Layer)
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new OpenApiInfo
    {
        Title = "Task Manager API",
        Version = "v1",
        Description = "Angular & .NET Training Demo — Task Manager"
    });
    // Add JWT Auth to Swagger UI
    c.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Name = "Authorization",
        Type = SecuritySchemeType.Http,
        Scheme = "Bearer",
        BearerFormat = "JWT",
        In = ParameterLocation.Header,
        Description = "Enter your JWT token (without 'Bearer' prefix)"
    });
    c.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        {
            new OpenApiSecurityScheme
            {
                Reference = new OpenApiReference { Type = ReferenceType.SecurityScheme, Id = "Bearer" }
            },
            Array.Empty<string>()
        }
    });
});

// SLIDE 10 – Entity Framework Core with InMemory DB (swap to SQLite/SQL Server for production)
builder.Services.AddDbContext<AppDbContext>(opt =>
    opt.UseInMemoryDatabase("TaskManagerDb"));

// SLIDE 14 – JWT Authentication setup
var jwtKey = builder.Configuration["Jwt:Key"]!;
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidIssuer = builder.Configuration["Jwt:Issuer"],
            ValidateAudience = true,
            ValidAudience = builder.Configuration["Jwt:Audience"],
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey)),
            ValidateLifetime = true,
            ClockSkew = TimeSpan.Zero
        };
    });

builder.Services.AddAuthorization();

// SLIDE 11 – Clean Architecture: Dependency Injection registrations
// Infrastructure implementations wired to domain interfaces
builder.Services.AddScoped<ITaskRepository, TaskRepository>();
builder.Services.AddScoped<IUserRepository, UserRepository>();
builder.Services.AddScoped<IJwtService, JwtService>();
builder.Services.AddScoped<IAuthService, AuthService>();
builder.Services.AddScoped<ITaskService, TaskService>();

// CORS – Allow Angular dev server (SLIDE 12 – API Integration)
builder.Services.AddCors(opt =>
    opt.AddPolicy("AngularDev", policy =>
        policy.WithOrigins("http://localhost:4200")
              .AllowAnyHeader()
              .AllowAnyMethod()));

// ============================================================
// MIDDLEWARE PIPELINE — Order is critical (SLIDE 9)
// ============================================================
var app = builder.Build();

// 1. Custom error handling (first — catches all downstream errors)
app.UseErrorHandling();

// 2. Correlation ID middleware
app.UseMiddleware<CorrelationIdMiddleware>();

// 3. Swagger UI (dev only)
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI(c => c.SwaggerEndpoint("/swagger/v1/swagger.json", "Task Manager API v1"));
}

// 4. HTTPS redirect
app.UseHttpsRedirection();

// 5. CORS
app.UseCors("AngularDev");

// 6. Authentication THEN Authorization (order matters!)
app.UseAuthentication();
app.UseAuthorization();

// 7. Map controllers
app.MapControllers();

// Seed the in-memory database on startup
using var scope = app.Services.CreateScope();
var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
db.Database.EnsureCreated();

app.Run();
