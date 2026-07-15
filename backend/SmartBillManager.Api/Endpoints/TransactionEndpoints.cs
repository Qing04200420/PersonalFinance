using Microsoft.EntityFrameworkCore;
using SmartBillManager.Api.Data;
using SmartBillManager.Api.Models;

namespace SmartBillManager.Api.Endpoints;

public static class TransactionEndpoints
{
    public static IEndpointRouteBuilder MapTransactionEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/transactions").WithTags("Transactions");

        group.MapGet("/", async (
            DateTimeOffset? from,
            DateTimeOffset? to,
            TransactionType? type,
            int? accountId,
            AppDbContext db) =>
        {
            var query = db.Transactions.AsNoTracking().Include(x => x.Account).AsQueryable();
            if (from.HasValue) query = query.Where(x => x.OccurredAt >= from.Value);
            if (to.HasValue) query = query.Where(x => x.OccurredAt < to.Value);
            if (type.HasValue) query = query.Where(x => x.Type == type.Value);
            if (accountId.HasValue) query = query.Where(x => x.AccountId == accountId.Value);
            return Results.Ok(await query.OrderByDescending(x => x.OccurredAt).ThenByDescending(x => x.Id).ToListAsync());
        });

        group.MapPost("/", async (TransactionRequest request, AppDbContext db) =>
        {
            var error = Validate(request);
            if (error is not null) return error;
            if (!await db.Accounts.AnyAsync(x => x.Id == request.AccountId)) return Results.NotFound("找不到帳戶");

            var transaction = ToEntity(request);
            db.Transactions.Add(transaction);
            await db.SaveChangesAsync();
            return Results.Created($"/api/transactions/{transaction.Id}", transaction);
        });

        group.MapPut("/{id:int}", async (int id, TransactionRequest request, AppDbContext db) =>
        {
            var error = Validate(request);
            if (error is not null) return error;
            var transaction = await db.Transactions.FindAsync(id);
            if (transaction is null) return Results.NotFound();
            if (!await db.Accounts.AnyAsync(x => x.Id == request.AccountId)) return Results.NotFound("找不到帳戶");

            transaction.AccountId = request.AccountId;
            transaction.Type = request.Type;
            transaction.Amount = request.Amount;
            transaction.Category = request.Category.Trim();
            transaction.Title = request.Title.Trim();
            transaction.Note = request.Note?.Trim();
            transaction.OccurredAt = request.OccurredAt;
            await db.SaveChangesAsync();
            return Results.NoContent();
        });

        group.MapDelete("/{id:int}", async (int id, AppDbContext db) =>
        {
            var transaction = await db.Transactions.FindAsync(id);
            if (transaction is null) return Results.NotFound();
            db.Transactions.Remove(transaction);
            await db.SaveChangesAsync();
            return Results.NoContent();
        });

        return app;
    }

    private static IResult? Validate(TransactionRequest request)
    {
        var errors = new Dictionary<string, string[]>();
        if (request.Amount <= 0) errors["amount"] = ["金額必須大於 0"];
        if (string.IsNullOrWhiteSpace(request.Title)) errors["title"] = ["名稱不可空白"];
        if (string.IsNullOrWhiteSpace(request.Category)) errors["category"] = ["分類不可空白"];
        return errors.Count > 0 ? Results.ValidationProblem(errors) : null;
    }

    private static FinanceTransaction ToEntity(TransactionRequest request) => new()
    {
        AccountId = request.AccountId,
        Type = request.Type,
        Amount = request.Amount,
        Category = request.Category.Trim(),
        Title = request.Title.Trim(),
        Note = request.Note?.Trim(),
        OccurredAt = request.OccurredAt
    };
}
