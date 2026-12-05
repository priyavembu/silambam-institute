FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src

# Copy csproj files and restore
COPY ["SilambamInstitute.API/SilambamInstitute.API.csproj", "SilambamInstitute.API/"]
COPY ["SilambamInstitute.Application/SilambamInstitute.Application.csproj", "SilambamInstitute.Application/"]
COPY ["SilambamInstitute.Domain/SilambamInstitute.Domain.csproj", "SilambamInstitute.Domain/"]
COPY ["SilambamInstitute.Infrastructure/SilambamInstitute.Infrastructure.csproj", "SilambamInstitute.Infrastructure/"]
RUN dotnet restore "SilambamInstitute.API/SilambamInstitute.API.csproj"

# Copy everything and publish
COPY . .
WORKDIR "/src/SilambamInstitute.API"
RUN dotnet publish "SilambamInstitute.API.csproj" -c Release -o /app/publish /p:UseAppHost=false

# Final runtime image
FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS final
WORKDIR /app
COPY --from=build /app/publish .
ENV ASPNETCORE_ENVIRONMENT=Production
EXPOSE 10000
ENTRYPOINT ["dotnet", "SilambamInstitute.API.dll"]
