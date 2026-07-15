namespace SmartBillManager.Api.Models;

public record AccountRequest(string Name, decimal InitialBalance, string Currency = "TWD");
public record TransactionRequest(
    int AccountId,
    TransactionType Type,
    decimal Amount,
    string Category,
    string Title,
    string? Note,
    DateTimeOffset OccurredAt);
public record BillRequest(
    int AccountId,
    string Name,
    decimal Amount,
    string Category,
    DateOnly DueDate,
    bool ReminderEnabled = true);
public record MarkBillPaidRequest(DateTimeOffset? PaidAt);
public record AccountBalanceResponse(int Id, string Name, string Currency, decimal InitialBalance, decimal Balance);
public record CategoryTotal(string Category, decimal Amount, decimal Percentage);
