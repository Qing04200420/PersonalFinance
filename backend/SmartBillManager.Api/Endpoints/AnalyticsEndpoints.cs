using Microsoft.EntityFrameworkCore;
using SmartBillManager.Api.Data;
using SmartBillManager.Api.Models;

namespace SmartBillManager.Api.Endpoints;

public static class AnalyticsEndpoints
{
    public static IEndpointRouteBuilder MapAnalyticsEndpoints(this IEndpointRouteBuilder app)
    {
        app.MapGet("/api/analytics/summary", async (DateTimeOffset? from, DateTimeOffset? to, AppDbContext db) =>
        {
            var start = from ?? new DateTimeOffset(DateTime.Today.AddDays(1 - DateTime.Today.Day));
            var end = to ?? start.AddMonths(1);
            var rows = await db.Transactions.AsNoTracking()
                .Where(x => x.OccurredAt >= start && x.OccurredAt < end)
                .ToListAsync();

            var income = rows.Where(x => x.Type == TransactionType.Income).Sum(x => x.Amount);
            var expenseRows = rows.Where(x => x.Type == TransactionType.Expense).ToList();
            var expense = expenseRows.Sum(x => x.Amount);
            var categories = expenseRows.GroupBy(x => x.Category)
                .Select(g => new CategoryTotal(g.Key, g.Sum(x => x.Amount),
                    expense == 0 ? 0 : Math.Round(g.Sum(x => x.Amount) / expense * 100, 1)))
                .OrderByDescending(x => x.Amount)
                .ToList();
            var daily = rows.GroupBy(x => DateOnly.FromDateTime(x.OccurredAt.LocalDateTime))
                .OrderBy(x => x.Key)
                .Select(g => new
                {
                    date = g.Key,
                    income = g.Where(x => x.Type == TransactionType.Income).Sum(x => x.Amount),
                    expense = g.Where(x => x.Type == TransactionType.Expense).Sum(x => x.Amount)
                });

            return Results.Ok(new { from = start, to = end, income, expense, net = income - expense, categories, daily });
        }).WithTags("Analytics");

        return app;
    }
}
