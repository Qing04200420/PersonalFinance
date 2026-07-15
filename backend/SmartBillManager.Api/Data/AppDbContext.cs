using Microsoft.EntityFrameworkCore;
using SmartBillManager.Api.Models;

namespace SmartBillManager.Api.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<Account> Accounts => Set<Account>();
    public DbSet<FinanceTransaction> Transactions => Set<FinanceTransaction>();
    public DbSet<Bill> Bills => Set<Bill>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Account>(entity =>
        {
            entity.Property(x => x.Name).HasMaxLength(80);
            entity.Property(x => x.Currency).HasMaxLength(3);
            entity.Property(x => x.InitialBalance).HasPrecision(18, 2);
        });

        modelBuilder.Entity<FinanceTransaction>(entity =>
        {
            entity.Property(x => x.Type).HasConversion<string>().HasMaxLength(16);
            entity.Property(x => x.Amount).HasPrecision(18, 2);
            entity.Property(x => x.Category).HasMaxLength(40);
            entity.Property(x => x.Title).HasMaxLength(120);
            entity.Property(x => x.Note).HasMaxLength(500);
            entity.HasIndex(x => x.OccurredAt);
        });

        modelBuilder.Entity<Bill>(entity =>
        {
            entity.Property(x => x.Status).HasConversion<string>().HasMaxLength(16);
            entity.Property(x => x.Amount).HasPrecision(18, 2);
            entity.Property(x => x.Name).HasMaxLength(120);
            entity.Property(x => x.Category).HasMaxLength(40);
            entity.HasIndex(x => new { x.DueDate, x.Status });
        });
    }
}
