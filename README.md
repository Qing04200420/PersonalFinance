# 智慧帳單管家

一套可自行部署的財務管理 PWA，涵蓋帳單、收入、支出、行事曆、LINE 到期提醒、支出分析與帳戶餘額計算。

## 已完成功能

- 建立、編輯、刪除收入與支出，支援帳戶、分類、日期及備註。
- 建立待繳帳單、逾期判斷、手動提醒及標記已繳；標記已繳會同步建立支出。
- 行事曆提供年、月、週、日四種檢視。
- 依期間計算總收入、總支出、淨額、每日趨勢與分類占比。
- 帳戶餘額即時計算：`期初餘額 + 收入 - 支出`。
- 可安裝的 React PWA，支援靜態介面離線載入與響應式版面。
- .NET 背景服務定期檢查即將到期與逾期帳單，透過 LINE Messaging API 推播。

> LINE Notify 已於 2025-03-31 結束服務，因此本專案採官方建議的 LINE Messaging API。公告：<https://notify-bot.line.me/>

## 技術架構

- Frontend：React、Vite、原生 Service Worker PWA、CSS 圖表
- Backend：ASP.NET Core 10 Minimal API、EF Core
- Database：MySQL 8.4、Pomelo EF Core Provider
- Deployment：Docker Compose、Nginx

## 快速啟動（Docker）

1. 複製環境設定：

   ```powershell
   Copy-Item .env.example .env
   ```

2. 如需 LINE 推播，在 `.env` 填入 Messaging API 的 Channel Access Token 與接收者 User ID。
3. 啟動整套服務：

   ```powershell
   docker compose up --build
   ```

4. 開啟 <http://localhost:5173>。API 健康檢查位於 <http://localhost:5000/api/health>。

首次啟動會自動建立資料表與一個「主要帳戶」。正式環境請替換 Compose 內的示範密碼，並使用 Secret 管理 LINE 權杖。

## 本機開發

先啟動 MySQL：

```powershell
docker compose up -d db
```

開啟兩個終端：

```powershell
dotnet run --project backend/SmartBillManager.Api
```

```powershell
Set-Location frontend
npm.cmd install
npm.cmd run dev
```

前端開發伺服器會將 `/api` 代理至 `http://localhost:5000`。

## LINE Messaging API 設定

1. 在 LINE Developers 建立 Provider、Messaging API Channel 與官方帳號。
2. 簽發 Channel Access Token，並取得接收者的 User ID。
3. 將值放入 `.env`：

   ```text
   LINE_CHANNEL_ACCESS_TOKEN=你的權杖
   LINE_TARGET_USER_ID=U開頭的使用者ID
   ```

使用者必須已將官方帳號加為好友，或符合 LINE Push Message 的傳送條件。API 文件：<https://developers.line.biz/en/reference/messaging-api/#send-push-message>

## 主要 API

| Method | Path | 用途 |
|---|---|---|
| GET / POST | `/api/accounts` | 帳戶與即時餘額／新增帳戶 |
| GET / POST | `/api/transactions` | 查詢／新增收支 |
| PUT / DELETE | `/api/transactions/{id}` | 修改／刪除收支 |
| GET / POST | `/api/bills` | 查詢／新增帳單 |
| POST | `/api/bills/{id}/pay` | 標記已繳並建立支出 |
| POST | `/api/bills/{id}/remind` | 立即傳送 LINE 提醒 |
| GET | `/api/analytics/summary` | 期間支出分析 |

## 專案結構

```text
backend/SmartBillManager.Api/  .NET API、EF Core、提醒背景工作
frontend/                      React PWA、儀表板與各功能頁
docker-compose.yml             MySQL、API、Web 一鍵啟動
```
