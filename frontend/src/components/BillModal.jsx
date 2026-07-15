import { useState } from 'react'
import Modal from './Modal'
import { dateInput, expenseCategories } from '../services/format'

export default function BillModal({ accounts, onClose, onSave }) {
  const future = new Date(); future.setDate(future.getDate() + 7)
  const [busy, setBusy] = useState(false)
  const [form, setForm] = useState({ accountId: accounts[0]?.id || '', name: '', amount: '', category: '帳單', dueDate: dateInput(future), reminderEnabled: true })
  const set = event => setForm({ ...form, [event.target.name]: event.target.type === 'checkbox' ? event.target.checked : event.target.value })
  const submit = async event => {
    event.preventDefault(); setBusy(true)
    try { await onSave({ ...form, accountId: Number(form.accountId), amount: Number(form.amount) }); onClose() }
    finally { setBusy(false) }
  }
  return <Modal title="新增待繳帳單" subtitle="設定期限，到期前主動提醒" onClose={onClose}>
    <form className="form" onSubmit={submit}>
      <div className="form-grid">
        <label className="span-2"><span>帳單名稱</span><input name="name" value={form.name} onChange={set} placeholder="例如：七月電費" required autoFocus /></label>
        <label><span>金額</span><input name="amount" value={form.amount} onChange={set} type="number" min="1" placeholder="0" required /></label>
        <label><span>繳費期限</span><input name="dueDate" value={form.dueDate} onChange={set} type="date" required /></label>
        <label><span>分類</span><select name="category" value={form.category} onChange={set}>{expenseCategories.map(x => <option key={x}>{x}</option>)}</select></label>
        <label><span>扣款帳戶</span><select name="accountId" value={form.accountId} onChange={set} required>{accounts.map(x => <option value={x.id} key={x.id}>{x.name}</option>)}</select></label>
      </div>
      <label className="switch-row"><div><b>LINE 到期提醒</b><span>到期前三天起，每日提醒一次</span></div><input type="checkbox" name="reminderEnabled" checked={form.reminderEnabled} onChange={set} /></label>
      <div className="modal-actions"><button type="button" className="secondary" onClick={onClose}>取消</button><button className="primary" disabled={busy || !accounts.length}>{busy ? '建立中…' : '建立帳單'}</button></div>
    </form>
  </Modal>
}
