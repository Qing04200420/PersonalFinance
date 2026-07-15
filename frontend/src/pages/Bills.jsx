import { BellRing, Check, Clock3, MoreHorizontal, Plus, Send, Trash2, TriangleAlert } from '../components/icons'
import { money } from '../services/format'

export default function Bills({ bills, onAdd, onPay, onRemind, onDelete }) {
  const active = bills.filter(x => x.status !== 'Paid')
  const paid = bills.filter(x => x.status === 'Paid')
  const daysTo = date => Math.ceil((new Date(`${date}T23:59:59`) - new Date()) / 86400000)
  return <div className="page-stack">
    <section className="bill-banner"><div className="banner-icon"><BellRing /></div><div><span>待繳總額</span><strong>{money(active.reduce((sum, x) => sum + Number(x.amount), 0))}</strong><p>{active.length ? `共有 ${active.length} 筆帳單等你處理` : '太棒了，所有帳單都處理完成'}</p></div><button className="light-button" onClick={onAdd}><Plus size={18} />新增帳單</button></section>
    <div className="section-heading"><div><span>優先處理</span><h2>待繳帳單</h2></div><small>依到期日排序</small></div>
    <section className="bill-grid">{active.map(bill => {
      const days = daysTo(bill.dueDate)
      return <article className={`bill-card card ${days < 0 ? 'overdue' : days <= 3 ? 'urgent' : ''}`} key={bill.id}>
        <div className="bill-card-head"><div className="bill-category">{bill.category.slice(0, 1)}</div><div><b>{bill.name}</b><span>{bill.account?.name}</span></div><button><MoreHorizontal /></button></div>
        <strong>{money(bill.amount)}</strong>
        <div className="bill-due">{days < 0 ? <TriangleAlert /> : <Clock3 />}<div><span>{days < 0 ? `已逾期 ${-days} 天` : days === 0 ? '今天到期' : `${days} 天後到期`}</span><b>{bill.dueDate.replaceAll('-', '/')}</b></div></div>
        <div className="bill-actions"><button className="secondary" onClick={() => onRemind(bill.id)}><Send size={15} />立即提醒</button><button className="primary" onClick={() => onPay(bill.id)}><Check size={15} />標記已繳</button><button className="danger-icon" onClick={() => onDelete(bill.id)}><Trash2 size={16} /></button></div>
      </article>
    })}{!active.length && <div className="card empty-state wide"><div>✓</div><h3>目前沒有待繳帳單</h3><p>新增帳單後，到期前會自動提醒你。</p></div>}</section>
    {!!paid.length && <><div className="section-heading"><div><span>已完成</span><h2>最近繳費</h2></div></div><section className="card paid-list">{paid.slice(0, 5).map(bill => <div key={bill.id}><span className="paid-check"><Check /></span><div><b>{bill.name}</b><small>{bill.dueDate.replaceAll('-', '/')} · {bill.account?.name}</small></div><strong>{money(bill.amount)}</strong></div>)}</section></>}
  </div>
}
