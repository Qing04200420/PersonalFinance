import { useState } from 'react'
import { Bell, CheckCircle2, Download, Landmark, Plus, ShieldCheck } from '../components/icons'
import { money } from '../services/format'

export default function Settings({ accounts, onAddAccount, installPrompt }) {
  const [form, setForm] = useState({ name: '', initialBalance: '', currency: 'TWD' })
  const [busy, setBusy] = useState(false)
  const submit = async event => {
    event.preventDefault(); setBusy(true)
    try { await onAddAccount({ ...form, initialBalance: Number(form.initialBalance) }); setForm({ name: '', initialBalance: '', currency: 'TWD' }) }
    finally { setBusy(false) }
  }
  return <div className="settings-grid">
    <section className="card settings-card"><div className="section-title"><div><span>資金來源</span><h2>帳戶管理</h2></div></div><div className="settings-accounts">{accounts.map(x => <div key={x.id}><span><Landmark /></span><div><b>{x.name}</b><small>期初 {money(x.initialBalance)}</small></div><strong>{money(x.balance)}</strong></div>)}</div><form className="inline-form" onSubmit={submit}><label><span>帳戶名稱</span><input placeholder="例如：薪轉帳戶" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required /></label><label><span>期初餘額</span><input type="number" placeholder="0" value={form.initialBalance} onChange={e => setForm({ ...form, initialBalance: e.target.value })} required /></label><button className="primary" disabled={busy}><Plus />新增</button></form></section>
    <section className="card settings-card"><div className="section-title"><div><span>訊息通知</span><h2>LINE Messaging API</h2></div><span className="status-chip"><CheckCircle2 />後端整合完成</span></div><div className="setup-note"><Bell /><div><b>啟用帳單到期推播</b><p>在後端的 <code>appsettings.json</code> 或環境變數設定 Channel Access Token 與接收者 User ID，重啟 API 即可。</p><pre>LineMessaging__ChannelAccessToken=你的權杖<br />LineMessaging__TargetUserId=U開頭的使用者ID</pre></div></div></section>
    <section className="card settings-card"><div className="section-title"><div><span>離線使用</span><h2>安裝應用程式</h2></div></div><div className="install-row"><div className="install-icon"><Download /></div><div><b>將帳單管家加到裝置</b><p>安裝後可從主畫面快速開啟，靜態介面也支援離線載入。</p></div><button className="secondary" disabled={!installPrompt} onClick={installPrompt || undefined}>{installPrompt ? '立即安裝' : '已安裝或使用瀏覽器選單'}</button></div></section>
    <section className="privacy-note"><ShieldCheck /><div><b>你的財務資料由你掌握</b><p>所有紀錄儲存在你部署的 MySQL 資料庫，不會傳送到其他分析服務。</p></div></section>
  </div>
}
