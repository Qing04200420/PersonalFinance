using System.Net.Http.Headers;
using System.Net.Http.Json;
using Microsoft.Extensions.Options;
using SmartBillManager.Api.Models;

namespace SmartBillManager.Api.Services;

public class LineMessagingOptions
{
    public string ChannelAccessToken { get; set; } = "";
    public string TargetUserId { get; set; } = "";
}

public interface ILineMessagingService
{
    Task<(bool Success, string Message)> SendBillReminderAsync(Bill bill, CancellationToken cancellationToken = default);
}

public class LineMessagingService(
    HttpClient httpClient,
    IOptions<LineMessagingOptions> options,
    ILogger<LineMessagingService> logger) : ILineMessagingService
{
    public async Task<(bool Success, string Message)> SendBillReminderAsync(
        Bill bill,
        CancellationToken cancellationToken = default)
    {
        var settings = options.Value;
        if (string.IsNullOrWhiteSpace(settings.ChannelAccessToken) || string.IsNullOrWhiteSpace(settings.TargetUserId))
            return (false, "尚未設定 LINE Messaging API 的 ChannelAccessToken 或 TargetUserId");

        var days = bill.DueDate.DayNumber - DateOnly.FromDateTime(DateTime.Today).DayNumber;
        var timing = days switch
        {
            < 0 => $"已逾期 {-days} 天",
            0 => "今天到期",
            _ => $"還有 {days} 天到期"
        };
        var text = $"【智慧帳單管家】繳費提醒\n{bill.Name}\n金額：NT$ {bill.Amount:N0}\n期限：{bill.DueDate:yyyy/MM/dd}（{timing}）";

        using var request = new HttpRequestMessage(HttpMethod.Post, "https://api.line.me/v2/bot/message/push");
        request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", settings.ChannelAccessToken);
        request.Headers.Add("X-Line-Retry-Key", Guid.NewGuid().ToString());
        request.Content = JsonContent.Create(new
        {
            to = settings.TargetUserId,
            messages = new[] { new { type = "text", text } }
        });

        var response = await httpClient.SendAsync(request, cancellationToken);
        if (response.IsSuccessStatusCode) return (true, "ok");
        var detail = await response.Content.ReadAsStringAsync(cancellationToken);
        logger.LogWarning("LINE reminder failed: {StatusCode} {Detail}", response.StatusCode, detail);
        return (false, $"LINE 傳送失敗：{(int)response.StatusCode}");
    }
}
