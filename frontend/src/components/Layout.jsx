import {
  LayoutDashboard, ArrowLeftRight, CalendarDays, ReceiptText, ChartNoAxesCombined,
  Settings, Menu, X, Plus
} from './icons'
import { useState } from 'react'

const items = [
  ['dashboard', '總覽', LayoutDashboard],
  ['transactions', '收支紀錄', ArrowLeftRight],
  ['calendar', '行事曆', CalendarDays],
  ['bills', '帳單提醒', ReceiptText],
  ['analytics', '支出分析', ChartNoAxesCombined],
  ['settings', '設定', Settings]
]

export default function Layout({ page, setPage, onAdd, children }) {
  const [open, setOpen] = useState(false)
  const active = items.find(([id]) => id === page)
  const go = id => { setPage(id); setOpen(false) }
  return <div className="shell">
    <aside className={`sidebar ${open ? 'open' : ''}`}>
      <div className="brand"><img src="/logo.svg" alt="" /><div><b>智慧帳單管家</b><span>每一筆，都心中有數</span></div></div>
      <nav>{items.map(([id, label, Icon]) =>
        <button className={page === id ? 'active' : ''} onClick={() => go(id)} key={id}>
          <Icon size={20} /><span>{label}</span>
        </button>
      )}</nav>
      <div className="sidebar-tip"><span>💡</span><div><b>聰明提醒</b><p>設定帳單後，我們會在到期前通知你。</p></div></div>
    </aside>
    {open && <button className="scrim" onClick={() => setOpen(false)} aria-label="關閉選單" />}
    <main>
      <header className="topbar">
        <button className="menu-button" onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
        <div><span className="eyebrow">智慧財務日常</span><h1>{active?.[1]}</h1></div>
        <button className="primary add-button" onClick={onAdd}><Plus size={18} />新增紀錄</button>
      </header>
      <div className="content">{children}</div>
    </main>
  </div>
}
