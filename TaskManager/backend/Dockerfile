# ============================================================
# SLIDE 18 – Docker: Multi-stage Dockerfile for .NET
# Stage 1 (build) → Stage 2 (runtime) = smaller final image
# ============================================================

# Stage 1: Build
FROM mcr.microsoft.com/dotnet/sdk:7.0 AS build
WORKDIR /src
COPY TaskManagerAPI/TaskManagerAPI.csproj TaskManagerAPI/
RUN dotnet restore TaskManagerAPI/TaskManagerAPI.csproj
COPY . .
RUN dotnet publish TaskManagerAPI/TaskManagerAPI.csproj -c Release -o /app/publish

# Stage 2: Runtime (smaller image — only ASP.NET runtime)
FROM mcr.microsoft.com/dotnet/aspnet:7.0 AS runtime
WORKDIR /app
EXPOSE 80
COPY --from=build /app/publish .
ENTRYPOINT ["dotnet", "TaskManagerAPI.dll"]
