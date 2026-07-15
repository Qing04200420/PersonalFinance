import { ArrowDownLeft, ArrowUpRight, Bell, ChevronRight, CreditCard, Landmark, Plus, WalletCards } from '../components/icons'
import { money, shortDate } from '../services/format'

const typeIcon = transaction => transaction.type === 'Income' ? <ArrowDownLeft /> : <ArrowUpRight />

export default function Dashboard({ accounts, transactions, bills, analytics, setPage, onAdd, onAddBill, onPay }) {
  const total = accounts.reduce((sum, x) => sum + Number(x.balance), 0)
  const pending = bills.filter(x => x.status !== 'Paid').slice(0, 3)
  const chartData = (analytics?.daily || []).map(x => ({ ...x, day: new Date(x.date).getDate() }))
  const chartMax = Math.max(1, ...chartData.map(x => Number(x.expense)))
  return <div className="dashboard page-stack">
    <section className="hero-balance">
      <div><span className="eyebrow light">所有帳戶總餘額</span><strong>{money(total)}</strong><p>本月收支淨額 <b className={(analytics?.net || 0) >= 0 ? 'positive' : 'negative'}>{analytics?.net >= 0 ? '+' : ''}{money(analytics?.net)}</b></p></div>
      <div className="balance-mark"><WalletCards /></div>
    </section>

    <section className="metric-grid">
      <article className="metric"><div className="metric-icon income"><ArrowDownLeft /></div><div><span>本月收入</span><strong>{money(analytics?.income)}</strong><small>持續累積，好好生活</small></div></article>
      <article className="metric"><div className="metric-icon expense"><ArrowUpRight /></div><div><span>本月支出</span><strong>{money(analytics?.expense)}</strong><small>{analytics?.categories?.[0] ? `主要為${analytics.categories[0].category}` : '尚無支出'}</small></div></article>
      <article className="metric"><div className="metric-icon bill"><Bell /></div><div><span>待繳帳單</span><strong>{pending.length} <em>筆</em></strong><small>{pending[0] ? `最近 ${pending[0].dueDate.replaceAll('-', '/')} 到期` : '帳單都處理好了'}</small></div></article>
    </section>

    <div className="dashboard-grid">
      <section className="card chart-card">
        <div className="section-title"><div><span>本月趨勢</span><h2>每日支出</h2></div><button className="text-button" onClick={() => setPage('analytics')}>查看分析 <ChevronRight size={16} /></button></div>
        <div className="mini-chart">{chartData.length ? <div className="native-bars">{chartData.map(x => <div className="native-bar" key={x.day} title={`${x.day} 日：${money(x.expense)}`}><i style={{ height: `${Math.max(4, Number(x.expense) / chartMax * 100)}%` }} /><span>{x.day}</span></div>)}</div> : <EmptyMini text="新增支出後，這裡會顯示趨勢" />}</div>
      </section>
      <section className="card account-card">
        <div className="section-title"><div><span>我的錢包</span><h2>帳戶餘額</h2></div></div>
        <div className="account-list">{accounts.map((account, index) => <div className="account-row" key={account.id}><div className={`account-icon tone-${index % 3}`}>{index ? <CreditCard /> : <Landmark />}</div><div><b>{account.name}</b><small>{account.currency}</small></div><strong>{money(account.balance)}</strong></div>)}</div>
      </section>
    </div>

    <div className="dashboard-grid bottom">
      <section className="card">
        <div className="section-title"><div><span>最近動態</span><h2>收支紀錄</h2></div><button className="text-button" onClick={() => setPage('transactions')}>全部紀錄 <ChevronRight size={16} /></button></div>
        <div className="transaction-list compact">{transactions.slice(0, 5).map(x => <div className="transaction-row" key={x.id}><div className={`transaction-icon ${x.type.toLowerCase()}`}>{typeIcon(x)}</div><div className="transaction-main"><b>{x.title}</b><small>{x.category} · {shortDate(x.occurredAt)}</small></div><strong className={x.type === 'Income' ? 'income-text' : ''}>{x.type === 'Income' ? '+' : '-'}{money(x.amount)}</strong></div>)}{!transactions.length && <EmptyMini text="還沒有收支紀錄" />}</div>
      </section>
      <section className="card bills-preview">
        <div className="section-title"><div><span>別忘了</span><h2>即將到期</h2></div><button className="icon-button tiny" onClick={onAddBill}><Plus size={18} /></button></div>
        {pending.map(bill => <div className="bill-mini" key={bill.id}><div className="due-date"><b>{new Date(`${bill.dueDate}T00:00:00`).getDate()}</b><span>{new Date(`${bill.dueDate}T00:00:00`).getMonth() + 1} 月</span></div><div><b>{bill.name}</b><small>{bill.account?.name}</small></div><div><strong>{money(bill.amount)}</strong><button onClick={() => onPay(bill.id)}>標記已繳</button></div></div>)}
        {!pending.length && <EmptyMini text="目前沒有待繳帳單" />}
      </section>
    </div>
    <button className="floating-add" onClick={onAdd}><Plus />新增一筆</button>
  </div>
}

function EmptyMini({ text }) { return <div className="empty-mini"><span>✦</span><p>{text}</p></div> }
