using Microsoft.EntityFrameworkCore;
using SmartBillManager.Api.Data;
using SmartBillManager.Api.Models;
using SmartBillManager.Api.Services;

namespace SmartBillManager.Api.Endpoints;

public static class BillEndpoints
{
    public static IEndpointRouteBuilder MapBillEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/bills").WithTags("Bills");

        group.MapGet("/", async (DateOnly? from, DateOnly? to, BillStatus? status, AppDbContext db) =>
        {
            var today = DateOnly.FromDateTime(DateTime.Today);
            await db.Bills.Where(x => x.Status == BillStatus.Pending && x.DueDate < today)
                .ExecuteUpdateAsync(setters => setters.SetProperty(x => x.Status, BillStatus.Overdue));

            var query = db.Bills.AsNoTracking().Include(x => x.Account).AsQueryable();
            if (from.HasValue) query = query.Where(x => x.DueDate >= from.Value);
            if (to.HasValue) query = query.Where(x => x.DueDate <= to.Value);
            if (status.HasValue) query = query.Where(x => x.Status == status.Value);
            return Results.Ok(await query.OrderBy(x => x.DueDate).ToListAsync());
        });

        group.MapPost("/", async (BillRequest request, AppDbContext db) =>
        {
            if (request.Amount <= 0 || string.IsNullOrWhiteSpace(request.Name))
                return Results.ValidationProblem(new Dictionary<string, string[]> { ["bill"] = ["請填寫帳單名稱與有效金額"] });
            if (!await db.Accounts.AnyAsync(x => x.Id == request.AccountId)) return Results.NotFound("找不到帳戶");

            var bill = new Bill
            {
                AccountId = request.AccountId,
                Name = request.Name.Trim(),
                Amount = request.Amount,
                Category = request.Category.Trim(),
                DueDate = request.DueDate,
                ReminderEnabled = request.ReminderEnabled
            };
            db.Bills.Add(bill);
            await db.SaveChangesAsync();
            return Results.Created($"/api/bills/{bill.Id}", bill);
        });

        group.MapPut("/{id:int}", async (int id, BillRequest request, AppDbContext db) =>
        {
            var bill = await db.Bills.FindAsync(id);
            if (bill is null) return Results.NotFound();
            bill.AccountId = request.AccountId;
            bill.Name = request.Name.Trim();
            bill.Amount = request.Amount;
            bill.Category = request.Category.Trim();
            bill.DueDate = request.DueDate;
            bill.ReminderEnabled = request.ReminderEnabled;
            await db.SaveChangesAsync();
            return Results.NoContent();
        });

        group.MapPost("/{id:int}/pay", async (int id, MarkBillPaidRequest request, AppDbContext db) =>
        {
            var bill = await db.Bills.FindAsync(id);
            if (bill is null) return Results.NotFound();
            if (bill.Status == BillStatus.Paid) return Results.Conflict("此帳單已繳費");

            await using var databaseTransaction = await db.Database.BeginTransactionAsync();
            var transaction = new FinanceTransaction
            {
                AccountId = bill.AccountId,
                Type = TransactionType.Expense,
                Amount = bill.Amount,
                Category = bill.Category,
                Title = bill.Name,
                Note = $"帳單 #{bill.Id} 繳費",
                OccurredAt = request.PaidAt ?? DateTimeOffset.Now
            };
            db.Transactions.Add(transaction);
            await db.SaveChangesAsync();
            bill.Status = BillStatus.Paid;
            bill.PaidTransactionId = transaction.Id;
            await db.SaveChangesAsync();
            await databaseTransaction.CommitAsync();
            return Results.Ok(transaction);
        });

        group.MapPost("/{id:int}/remind", async (int id, AppDbContext db, ILineMessagingService line) =>
        {
            var bill = await db.Bills.AsNoTracking().FirstOrDefaultAsync(x => x.Id == id);
            if (bill is null) return Results.NotFound();
            var result = await line.SendBillReminderAsync(bill);
            return result.Success ? Results.Ok(new { message = "提醒已送出" }) : Results.BadRequest(new { message = result.Message });
        });

        group.MapDelete("/{id:int}", async (int id, AppDbContext db) =>
        {
            var bill = await db.Bills.FindAsync(id);
            if (bill is null) return Results.NotFound();
            db.Bills.Remove(bill);
            await db.SaveChangesAsync();
            return Results.NoContent();
        });

        return app;
    }
}
