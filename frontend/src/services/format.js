export const money = value => new Intl.NumberFormat('zh-TW', {
  style: 'currency', currency: 'TWD', maximumFractionDigits: 0
}).format(Number(value || 0))

export const shortDate = value => new Intl.DateTimeFormat('zh-TW', {
  month: 'short', day: 'numeric'
}).format(new Date(value))

export const fullDate = value => new Intl.DateTimeFormat('zh-TW', {
  year: 'numeric', month: 'long', day: 'numeric', weekday: 'short'
}).format(new Date(value))

export const dateInput = (date = new Date()) => {
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000)
  return local.toISOString().slice(0, 10)
}

export function periodRange(mode, anchor) {
  const start = new Date(anchor)
  start.setHours(0, 0, 0, 0)
  if (mode === 'year') {
    start.setMonth(0, 1)
    return [start, new Date(start.getFullYear() + 1, 0, 1)]
  }
  if (mode === 'month') {
    start.setDate(1)
    return [start, new Date(start.getFullYear(), start.getMonth() + 1, 1)]
  }
  if (mode === 'week') {
    const weekday = start.getDay() || 7
    start.setDate(start.getDate() - weekday + 1)
    const end = new Date(start)
    end.setDate(end.getDate() + 7)
    return [start, end]
  }
  const end = new Date(start)
  end.setDate(end.getDate() + 1)
  return [start, end]
}

export function movePeriod(mode, anchor, amount) {
  const result = new Date(anchor)
  if (mode === 'year') result.setFullYear(result.getFullYear() + amount)
  else if (mode === 'month') result.setMonth(result.getMonth() + amount)
  else result.setDate(result.getDate() + amount * (mode === 'week' ? 7 : 1))
  return result
}

export function periodLabel(mode, anchor) {
  const [start, end] = periodRange(mode, anchor)
  if (mode === 'year') return `${start.getFullYear()} 年`
  if (mode === 'month') return `${start.getFullYear()} 年 ${start.getMonth() + 1} 月`
  if (mode === 'day') return fullDate(start)
  const last = new Date(end); last.setDate(last.getDate() - 1)
  return `${start.getMonth() + 1}/${start.getDate()} – ${last.getMonth() + 1}/${last.getDate()}`
}

export const expenseCategories = ['餐飲', '交通', '居家', '購物', '娛樂', '醫療', '教育', '帳單', '其他']
export const incomeCategories = ['薪資', '獎金', '投資', '退款', '其他']
