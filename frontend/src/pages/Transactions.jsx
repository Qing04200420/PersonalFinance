import { useMemo, useState } from 'react'
import { ArrowDownLeft, ArrowUpRight, Edit3, Search, Trash2 } from '../components/icons'
import { fullDate, money } from '../services/format'

export default function Transactions({ transactions, onEdit, onDelete }) {
  const [kind, setKind] = useState('all')
  const [search, setSearch] = useState('')
  const filtered = useMemo(() => transactions.filter(x =>
    (kind === 'all' || x.type.toLowerCase() === kind) &&
    `${x.title}${x.category}${x.note || ''}`.toLowerCase().includes(search.toLowerCase())
  ), [transactions, kind, search])
  const groups = filtered.reduce((result, item) => {
    const date = item.occurredAt.slice(0, 10)
    result[date] ||= []
    result[date].push(item)
    return result
  }, {})
  return <div className="page-stack">
    <section className="toolbar card"><div className="segmented"><button className={kind === 'all' ? 'active' : ''} onClick={() => setKind('all')}>全部</button><button className={kind === 'expense' ? 'active' : ''} onClick={() => setKind('expense')}>支出</button><button className={kind === 'income' ? 'active' : ''} onClick={() => setKind('income')}>收入</button></div><label className="search"><Search size={17} /><input placeholder="搜尋名稱、分類或備註" value={search} onChange={event => setSearch(event.target.value)} /></label></section>
    <section className="card records-card">
      {Object.entries(groups).map(([date, rows]) => <div className="record-group" key={date}>
        <div className="record-date"><b>{fullDate(`${date}T00:00:00`)}</b><span>當日淨額 {money(rows.reduce((sum, x) => sum + (x.type === 'Income' ? Number(x.amount) : -Number(x.amount)), 0))}</span></div>
        {rows.map(x => <div className="transaction-row detailed" key={x.id}><div className={`transaction-icon ${x.type.toLowerCase()}`}>{x.type === 'Income' ? <ArrowDownLeft /> : <ArrowUpRight />}</div><div className="transaction-main"><b>{x.title}</b><small>{x.category} · {x.account?.name}{x.note ? ` · ${x.note}` : ''}</small></div><strong className={x.type === 'Income' ? 'income-text' : ''}>{x.type === 'Income' ? '+' : '-'}{money(x.amount)}</strong><div className="row-actions"><button onClick={() => onEdit(x)} title="編輯"><Edit3 /></button><button className="danger" onClick={() => onDelete(x.id)} title="刪除"><Trash2 /></button></div></div>)}
      </div>)}
      {!filtered.length && <div className="empty-state"><div>⌁</div><h3>找不到符合的紀錄</h3><p>試試其他篩選條件，或新增第一筆收支。</p></div>}
    </section>
  </div>
}
