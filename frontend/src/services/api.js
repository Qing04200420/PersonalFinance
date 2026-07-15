const baseUrl = import.meta.env.VITE_API_URL || '/api'

async function request(path, options = {}) {
  const response = await fetch(`${baseUrl}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options
  })
  if (!response.ok) {
    const body = await response.json().catch(() => null)
    throw new Error(body?.message || body?.title || (typeof body === 'string' ? body : `請求失敗 (${response.status})`))
  }
  if (response.status === 204) return null
  return response.json()
}

function query(params) {
  const values = Object.entries(params).filter(([, value]) => value !== undefined && value !== null && value !== '')
  return values.length ? `?${new URLSearchParams(values)}` : ''
}

export const api = {
  accounts: () => request('/accounts'),
  createAccount: data => request('/accounts', { method: 'POST', body: JSON.stringify(data) }),
  transactions: params => request(`/transactions${query(params || {})}`),
  createTransaction: data => request('/transactions', { method: 'POST', body: JSON.stringify(data) }),
  updateTransaction: (id, data) => request(`/transactions/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteTransaction: id => request(`/transactions/${id}`, { method: 'DELETE' }),
  bills: params => request(`/bills${query(params || {})}`),
  createBill: data => request('/bills', { method: 'POST', body: JSON.stringify(data) }),
  payBill: id => request(`/bills/${id}/pay`, { method: 'POST', body: JSON.stringify({ paidAt: new Date().toISOString() }) }),
  remindBill: id => request(`/bills/${id}/remind`, { method: 'POST' }),
  deleteBill: id => request(`/bills/${id}`, { method: 'DELETE' }),
  analytics: params => request(`/analytics/summary${query(params || {})}`)
}
