using System.Text.Json.Serialization;
using Microsoft.EntityFrameworkCore;
using SmartBillManager.Api.Data;
using SmartBillManager.Api.Endpoints;
using SmartBillManager.Api.Services;

var builder = WebApplication.CreateBuilder(args);

var connectionString = builder.Configuration.GetConnectionString("DefaultConnection")
    ?? throw new InvalidOperationException("缺少 DefaultConnection 設定");

builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseMySql(connectionString, new MySqlServerVersion(new Version(8, 0, 36))));
builder.Services.AddOpenApi();
builder.Services.ConfigureHttpJsonOptions(options =>
    options.SerializerOptions.Converters.Add(new JsonStringEnumConverter()));
builder.Services.AddCors(options => options.AddDefaultPolicy(policy => policy
    .WithOrigins("http://localhost:5173")
    .AllowAnyHeader()
    .AllowAnyMethod()));
builder.Services.Configure<LineMessagingOptions>(builder.Configuration.GetSection("LineMessaging"));
builder.Services.Configure<ReminderOptions>(builder.Configuration.GetSection("Reminder"));
builder.Services.AddHttpClient<ILineMessagingService, LineMessagingService>();
builder.Services.AddHostedService<BillReminderWorker>();

var app = builder.Build();

if (!app.Environment.IsEnvironment("Testing"))
{
    await using var scope = app.Services.CreateAsyncScope();
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    await db.Database.EnsureCreatedAsync();
    if (!await db.Accounts.AnyAsync())
    {
        db.Accounts.Add(new SmartBillManager.Api.Models.Account
        {
            Name = "主要帳戶",
            InitialBalance = 0,
            Currency = "TWD"
        });
        await db.SaveChangesAsync();
    }
}

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseCors();
app.MapGet("/api/health", () => Results.Ok(new { status = "ok", time = DateTimeOffset.UtcNow }));
app.MapAccountEndpoints();
app.MapTransactionEndpoints();
app.MapBillEndpoints();
app.MapAnalyticsEndpoints();

app.Run();

public partial class Program { }
