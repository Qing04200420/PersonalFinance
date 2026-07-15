import { useCallback, useEffect, useState } from 'react'
import { AlertCircle, CheckCircle2, RefreshCw } from './components/icons'
import Layout from './components/Layout'
import TransactionModal from './components/TransactionModal'
import BillModal from './components/BillModal'
import Dashboard from './pages/Dashboard'
import Transactions from './pages/Transactions'
import Calendar from './pages/Calendar'
import Bills from './pages/Bills'
import Analytics from './pages/Analytics'
import Settings from './pages/Settings'
import { api } from './services/api'

export default function App() {
  const [page, setPage] = useState('dashboard')
  const [accounts, setAccounts] = useState([])
  const [transactions, setTransactions] = useState([])
  const [bills, setBills] = useState([])
  const [analytics, setAnalytics] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [toast, setToast] = useState(null)
  const [modal, setModal] = useState(null)
  const [editing, setEditing] = useState(null)
  const [installEvent, setInstallEvent] = useState(null)

  const load = useCallback(async () => {
    setLoading(true); setError('')
    try {
      const [accountRows, transactionRows, billRows, summary] = await Promise.all([
        api.accounts(), api.transactions(), api.bills(), api.analytics()
      ])
      setAccounts(accountRows); setTransactions(transactionRows); setBills(billRows); setAnalytics(summary)
    } catch (exception) { setError(exception.message) }
    finally { setLoading(false) }
  }, [])

  useEffect(() => { load() }, [load])
  useEffect(() => {
    const handler = event => { event.preventDefault(); setInstallEvent(event) }
    window.addEventListener('beforeinstallprompt', handler)
    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])
  useEffect(() => {
    if (!toast) return
    const timeout = setTimeout(() => setToast(null), 3200)
    return () => clearTimeout(timeout)
  }, [toast])

  const run = async (action, success, shouldThrow = false) => {
    try { await action(); setToast({ type: 'success', message: success }); await load() }
    catch (exception) {
      setToast({ type: 'error', message: exception.message })
      if (shouldThrow) throw exception
    }
  }
  const saveTransaction = data => run(
    () => editing ? api.updateTransaction(editing.id, data) : api.createTransaction(data),
    editing ? '紀錄已更新' : '已新增一筆紀錄',
    true
  )
  const deleteTransaction = async id => {
    if (!window.confirm('確定刪除這筆收支紀錄？')) return
    await run(() => api.deleteTransaction(id), '紀錄已刪除')
  }
  const deleteBill = async id => {
    if (!window.confirm('確定刪除這筆帳單？')) return
    await run(() => api.deleteBill(id), '帳單已刪除')
  }
  const install = installEvent ? async () => {
    await installEvent.prompt(); await installEvent.userChoice; setInstallEvent(null)
  } : null

  let view
  const common = { accounts, transactions, bills, analytics }
  if (page === 'transactions') view = <Transactions transactions={transactions} onEdit={x => { setEditing(x); setModal('transaction') }} onDelete={deleteTransaction} />
  else if (page === 'calendar') view = <Calendar transactions={transactions} bills={bills} />
  else if (page === 'bills') view = <Bills bills={bills} onAdd={() => setModal('bill')} onPay={id => run(() => api.payBill(id), '帳單已標記為已繳，並新增支出')} onRemind={id => run(() => api.remindBill(id), 'LINE 提醒已送出')} onDelete={deleteBill} />
  else if (page === 'analytics') view = <Analytics analytics={analytics} transactions={transactions} />
  else if (page === 'settings') view = <Settings accounts={accounts} onAddAccount={data => run(() => api.createAccount(data), '帳戶已新增', true)} installPrompt={install} />
  else view = <Dashboard {...common} setPage={setPage} onAdd={() => { setEditing(null); setModal('transaction') }} onAddBill={() => setModal('bill')} onPay={id => run(() => api.payBill(id), '帳單已繳，帳戶餘額同步更新')} />

  return <Layout page={page} setPage={setPage} onAdd={() => { setEditing(null); setModal('transaction') }}>
    {error ? <div className="connection-error"><AlertCircle /><div><b>無法連線到後端 API</b><p>{error}。請確認 MySQL 與 .NET API 已啟動。</p></div><button className="secondary" onClick={load}><RefreshCw />重試</button></div> : loading && !transactions.length ? <div className="loading"><span /><p>正在整理你的財務資料…</p></div> : view}
    {modal === 'transaction' && <TransactionModal accounts={accounts} initial={editing} onClose={() => { setModal(null); setEditing(null) }} onSave={saveTransaction} />}
    {modal === 'bill' && <BillModal accounts={accounts} onClose={() => setModal(null)} onSave={data => run(() => api.createBill(data), '帳單已建立', true)} />}
    {toast && <div className={`toast ${toast.type}`}>{toast.type === 'success' ? <CheckCircle2 /> : <AlertCircle />}<span>{toast.message}</span></div>}
  </Layout>
}
