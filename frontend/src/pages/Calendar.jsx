import { useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight, ReceiptText } from '../components/icons'
import { money, movePeriod, periodLabel, periodRange, shortDate } from '../services/format'

const modes = [['year', '年'], ['month', '月'], ['week', '週'], ['day', '日']]

export default function Calendar({ transactions, bills }) {
  const [mode, setMode] = useState('month')
  const [anchor, setAnchor] = useState(new Date())
  const [from, to] = periodRange(mode, anchor)
  const entries = useMemo(() => [
    ...transactions.map(x => ({ ...x, date: new Date(x.occurredAt), kind: 'transaction' })),
    ...bills.map(x => ({ ...x, date: new Date(`${x.dueDate}T12:00:00`), kind: 'bill', title: x.name }))
  ].filter(x => x.date >= from && x.date < to).sort((a, b) => a.date - b.date), [transactions, bills, from.getTime(), to.getTime()])

  return <div className="page-stack">
    <section className="calendar-toolbar card"><div className="segmented">{modes.map(([id, label]) => <button key={id} className={mode === id ? 'active' : ''} onClick={() => setMode(id)}>{label}</button>)}</div><div className="period-nav"><button className="icon-button" onClick={() => setAnchor(movePeriod(mode, anchor, -1))}><ChevronLeft /></button><button className="today" onClick={() => setAnchor(new Date())}>今天</button><strong>{periodLabel(mode, anchor)}</strong><button className="icon-button" onClick={() => setAnchor(movePeriod(mode, anchor, 1))}><ChevronRight /></button></div></section>
    {mode === 'month' ? <MonthGrid anchor={anchor} entries={entries} /> : mode === 'year' ? <YearGrid anchor={anchor} entries={entries} onMonth={month => { setAnchor(new Date(anchor.getFullYear(), month, 1)); setMode('month') }} /> : <Agenda entries={entries} />}
  </div>
}

function MonthGrid({ anchor, entries }) {
  const first = new Date(anchor.getFullYear(), anchor.getMonth(), 1)
  const gridStart = new Date(first); gridStart.setDate(first.getDate() - (first.getDay() || 7) + 1)
  const days = Array.from({ length: 42 }, (_, index) => { const date = new Date(gridStart); date.setDate(date.getDate() + index); return date })
  const today = new Date().toDateString()
  return <section className="card month-calendar"><div className="weekdays">{['一', '二', '三', '四', '五', '六', '日'].map(x => <span key={x}>週{x}</span>)}</div><div className="calendar-grid">{days.map(day => {
    const items = entries.filter(x => x.date.toDateString() === day.toDateString())
    return <div className={`calendar-day ${day.getMonth() !== anchor.getMonth() ? 'muted' : ''} ${day.toDateString() === today ? 'is-today' : ''}`} key={day.toISOString()}><b>{day.getDate()}</b><div>{items.slice(0, 3).map((x, index) => <span className={x.kind === 'bill' ? 'bill-event' : x.type.toLowerCase()} key={`${x.kind}-${x.id}-${index}`}>{x.kind === 'bill' ? '繳' : x.type === 'Income' ? '收' : '支'} {x.title}</span>)}{items.length > 3 && <small>另有 {items.length - 3} 筆</small>}</div></div>
  })}</div></section>
}

function YearGrid({ anchor, entries, onMonth }) {
  return <section className="year-grid">{Array.from({ length: 12 }, (_, month) => {
    const rows = entries.filter(x => x.date.getMonth() === month)
    const expenses = rows.filter(x => x.type === 'Expense' || x.kind === 'bill').reduce((sum, x) => sum + Number(x.amount), 0)
    return <button className="card month-summary" key={month} onClick={() => onMonth(month)}><span>{month + 1} 月</span><strong>{money(expenses)}</strong><small>{rows.length} 筆紀錄</small><div style={{ width: `${Math.min(100, rows.length * 8)}%` }} /></button>
  })}</section>
}

function Agenda({ entries }) {
  return <section className="card agenda">{entries.map((x, index) => <div className="agenda-row" key={`${x.kind}-${x.id}-${index}`}><time><b>{x.date.getDate()}</b><span>{x.date.toLocaleDateString('zh-TW', { weekday: 'short' })}</span></time><div className={`agenda-dot ${x.kind === 'bill' ? 'bill' : x.type.toLowerCase()}`} /><div><b>{x.title}</b><small>{x.kind === 'bill' ? <><ReceiptText size={13} />帳單到期</> : `${x.category} · ${shortDate(x.occurredAt)}`}</small></div><strong>{x.kind === 'transaction' && x.type === 'Income' ? '+' : '-'}{money(x.amount)}</strong></div>)}{!entries.length && <div className="empty-state"><div>◫</div><h3>這段期間沒有行程</h3><p>收支與帳單日期都會顯示在這裡。</p></div>}</section>
}
