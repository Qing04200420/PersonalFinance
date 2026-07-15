using Microsoft.EntityFrameworkCore;
using SmartBillManager.Api.Data;
using SmartBillManager.Api.Models;

namespace SmartBillManager.Api.Endpoints;

public static class AccountEndpoints
{
    public static IEndpointRouteBuilder MapAccountEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/accounts").WithTags("Accounts");

        group.MapGet("/", async (AppDbContext db) =>
        {
            var accounts = await db.Accounts.AsNoTracking().OrderBy(x => x.Id).ToListAsync();
            var movements = await db.Transactions.AsNoTracking()
                .GroupBy(x => x.AccountId)
                .Select(g => new
                {
                    AccountId = g.Key,
                    Net = g.Sum(x => x.Type == TransactionType.Income ? x.Amount : -x.Amount)
                }).ToDictionaryAsync(x => x.AccountId, x => x.Net);

            return Results.Ok(accounts.Select(x => new AccountBalanceResponse(
                x.Id, x.Name, x.Currency, x.InitialBalance,
                x.InitialBalance + movements.GetValueOrDefault(x.Id))));
        });

        group.MapPost("/", async (AccountRequest request, AppDbContext db) =>
        {
            if (string.IsNullOrWhiteSpace(request.Name))
                return Results.ValidationProblem(new Dictionary<string, string[]> { ["name"] = ["帳戶名稱不可空白"] });

            var account = new Account
            {
                Name = request.Name.Trim(),
                InitialBalance = request.InitialBalance,
                Currency = request.Currency.Trim().ToUpperInvariant()
            };
            db.Accounts.Add(account);
            await db.SaveChangesAsync();
            return Results.Created($"/api/accounts/{account.Id}", account);
        });

        group.MapPut("/{id:int}", async (int id, AccountRequest request, AppDbContext db) =>
        {
            var account = await db.Accounts.FindAsync(id);
            if (account is null) return Results.NotFound();
            account.Name = request.Name.Trim();
            account.InitialBalance = request.InitialBalance;
            account.Currency = request.Currency.Trim().ToUpperInvariant();
            await db.SaveChangesAsync();
            return Results.NoContent();
        });

        return app;
    }
}
