namespace SmartBillManager.Api.Models;

public enum TransactionType
{
    Expense,
    Income
}

public enum BillStatus
{
    Pending,
    Paid,
    Overdue
}

public class Account
{
    public int Id { get; set; }
    public required string Name { get; set; }
    public decimal InitialBalance { get; set; }
    public string Currency { get; set; } = "TWD";
    public DateTimeOffset CreatedAt { get; set; } = DateTimeOffset.UtcNow;
    public ICollection<FinanceTransaction> Transactions { get; set; } = [];
}

public class FinanceTransaction
{
    public int Id { get; set; }
    public int AccountId { get; set; }
    public Account? Account { get; set; }
    public TransactionType Type { get; set; }
    public decimal Amount { get; set; }
    public required string Category { get; set; }
    public required string Title { get; set; }
    public string? Note { get; set; }
    public DateTimeOffset OccurredAt { get; set; }
    public DateTimeOffset CreatedAt { get; set; } = DateTimeOffset.UtcNow;
}

public class Bill
{
    public int Id { get; set; }
    public int AccountId { get; set; }
    public Account? Account { get; set; }
    public required string Name { get; set; }
    public decimal Amount { get; set; }
    public required string Category { get; set; }
    public DateOnly DueDate { get; set; }
    public BillStatus Status { get; set; } = BillStatus.Pending;
    public bool ReminderEnabled { get; set; } = true;
    public DateTimeOffset? LastRemindedAt { get; set; }
    public int? PaidTransactionId { get; set; }
    public DateTimeOffset CreatedAt { get; set; } = DateTimeOffset.UtcNow;
}
