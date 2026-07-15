import { useEffect, useState } from 'react'
import Modal from './Modal'
import { dateInput, expenseCategories, incomeCategories } from '../services/format'

export default function TransactionModal({ accounts, initial, onClose, onSave }) {
  const [type, setType] = useState(initial?.type || 'Expense')
  const [busy, setBusy] = useState(false)
  const [form, setForm] = useState({
    accountId: initial?.accountId || accounts[0]?.id || '', amount: initial?.amount || '',
    title: initial?.title || '', category: initial?.category || '餐飲', note: initial?.note || '',
    occurredAt: dateInput(initial?.occurredAt ? new Date(initial.occurredAt) : new Date())
  })
  const categories = type === 'Expense' ? expenseCategories : incomeCategories
  useEffect(() => { if (!categories.includes(form.category)) setForm(x => ({ ...x, category: categories[0] })) }, [type])
  const set = event => setForm({ ...form, [event.target.name]: event.target.value })
  const submit = async event => {
    event.preventDefault(); setBusy(true)
    try {
      await onSave({ ...form, accountId: Number(form.accountId), amount: Number(form.amount), type, occurredAt: new Date(`${form.occurredAt}T12:00:00`).toISOString() })
      onClose()
    } finally { setBusy(false) }
  }
  return <Modal title={initial ? '編輯收支' : '新增收支'} subtitle="記下現在，未來更有餘裕" onClose={onClose}>
    <form onSubmit={submit} className="form">
      <div className="segmented large"><button type="button" className={type === 'Expense' ? 'active expense' : ''} onClick={() => setType('Expense')}>支出</button><button type="button" className={type === 'Income' ? 'active income' : ''} onClick={() => setType('Income')}>收入</button></div>
      <label className="amount-field"><span>金額</span><div><b>NT$</b><input name="amount" value={form.amount} onChange={set} type="number" min="1" step="1" placeholder="0" required autoFocus /></div></label>
      <div className="form-grid">
        <label><span>名稱</span><input name="title" value={form.title} onChange={set} placeholder="例如：午餐" required /></label>
        <label><span>分類</span><select name="category" value={form.category} onChange={set}>{categories.map(x => <option key={x}>{x}</option>)}</select></label>
        <label><span>帳戶</span><select name="accountId" value={form.accountId} onChange={set} required>{accounts.map(x => <option value={x.id} key={x.id}>{x.name}</option>)}</select></label>
        <label><span>日期</span><input name="occurredAt" value={form.occurredAt} onChange={set} type="date" required /></label>
      </div>
      <label><span>備註（選填）</span><textarea name="note" value={form.note} onChange={set} rows="2" placeholder="補充這筆紀錄的細節" /></label>
      <div className="modal-actions"><button type="button" className="secondary" onClick={onClose}>取消</button><button className="primary" disabled={busy || !accounts.length}>{busy ? '儲存中…' : '儲存紀錄'}</button></div>
    </form>
  </Modal>
}
