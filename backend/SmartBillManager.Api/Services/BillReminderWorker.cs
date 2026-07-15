using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using SmartBillManager.Api.Data;
using SmartBillManager.Api.Models;

namespace SmartBillManager.Api.Services;

public class ReminderOptions
{
    public int CheckIntervalMinutes { get; set; } = 60;
    public int DaysBeforeDue { get; set; } = 3;
}

public class BillReminderWorker(
    IServiceScopeFactory scopeFactory,
    IOptions<ReminderOptions> options,
    ILogger<BillReminderWorker> logger) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        var interval = TimeSpan.FromMinutes(Math.Max(5, options.Value.CheckIntervalMinutes));
        using var timer = new PeriodicTimer(interval);
        await CheckAsync(stoppingToken);
        while (await timer.WaitForNextTickAsync(stoppingToken))
            await CheckAsync(stoppingToken);
    }

    private async Task CheckAsync(CancellationToken cancellationToken)
    {
        try
        {
            await using var scope = scopeFactory.CreateAsyncScope();
            var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
            var line = scope.ServiceProvider.GetRequiredService<ILineMessagingService>();
            var today = DateOnly.FromDateTime(DateTime.Today);
            var until = today.AddDays(Math.Max(0, options.Value.DaysBeforeDue));
            var reminderCutoff = DateTimeOffset.UtcNow.AddHours(-20);

            await db.Bills.Where(x => x.Status == BillStatus.Pending && x.DueDate < today)
                .ExecuteUpdateAsync(s => s.SetProperty(x => x.Status, BillStatus.Overdue), cancellationToken);

            var dueBills = await db.Bills
                .Where(x => x.ReminderEnabled
                    && x.Status != BillStatus.Paid
                    && x.DueDate <= until
                    && (x.LastRemindedAt == null || x.LastRemindedAt < reminderCutoff))
                .ToListAsync(cancellationToken);

            foreach (var bill in dueBills)
            {
                var result = await line.SendBillReminderAsync(bill, cancellationToken);
                if (!result.Success) continue;
                bill.LastRemindedAt = DateTimeOffset.UtcNow;
                await db.SaveChangesAsync(cancellationToken);
            }
        }
        catch (OperationCanceledException) when (cancellationToken.IsCancellationRequested)
        {
        }
        catch (Exception exception)
        {
            logger.LogError(exception, "檢查帳單提醒時發生錯誤");
        }
    }
}
