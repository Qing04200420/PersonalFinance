import { useMemo, useState } from 'react'
import { ArrowDown, ArrowUp, PiggyBank, TrendingDown } from '../components/icons'
import { money } from '../services/format'

const colors = ['#176b5b', '#e69a69', '#e9bd68', '#6799a4', '#9c7ca5', '#7ca67a', '#d77878']

export default function Analytics({ analytics: monthlyAnalytics, transactions }) {
  const [period, setPeriod] = useState('本月')
  const analytics = useMemo(() => {
    if (period === '本月') return monthlyAnalytics
    const now = new Date()
    const start = period === '今年'
      ? new Date(now.getFullYear(), 0, 1)
      : new Date(now.getFullYear(), now.getMonth() - 2, 1)
    const rows = transactions.filter(x => new Date(x.occurredAt) >= start)
    const income = rows.filter(x => x.type === 'Income').reduce((sum, x) => sum + Number(x.amount), 0)
    const expenses = rows.filter(x => x.type === 'Expense')
    const expense = expenses.reduce((sum, x) => sum + Number(x.amount), 0)
    const totals = expenses.reduce((result, x) => {
      result[x.category] = (result[x.category] || 0) + Number(x.amount)
      return result
    }, {})
    const categories = Object.entries(totals).map(([category, amount]) => ({
      category, amount, percentage: expense ? Math.round(amount / expense * 1000) / 10 : 0
    })).sort((a, b) => b.amount - a.amount)
    return { income, expense, net: income - expense, categories }
  }, [period, monthlyAnalytics, transactions])
  const categories = analytics?.categories || []
  const savingRate = analytics?.income ? Math.round((analytics.net / analytics.income) * 100) : 0
  let angle = 0
  const donut = categories.map((x, i) => {
    const start = angle; angle += Number(x.percentage)
    return `${colors[i % colors.length]} ${start}% ${angle}%`
  }).join(', ')
  return <div className="page-stack">
    <section className="analysis-head"><div><span className="eyebrow">看懂錢花去哪裡</span><h2>支出分析</h2><p>從日常數字裡，找到更自在的理財節奏。</p></div><div className="segmented">{['本月', '近三月', '今年'].map(x => <button className={period === x ? 'active' : ''} onClick={() => setPeriod(x)} key={x}>{x}</button>)}</div></section>
    <section className="analysis-metrics"><article><div className="metric-icon expense"><TrendingDown /></div><span>總支出</span><strong>{money(analytics?.expense)}</strong><small><ArrowDown /> 本期累計</small></article><article><div className="metric-icon income"><PiggyBank /></div><span>收支淨額</span><strong>{money(analytics?.net)}</strong><small className={analytics?.net >= 0 ? 'good' : 'warn'}><ArrowUp /> 儲蓄率 {savingRate}%</small></article><article><span>平均每日支出</span><strong>{money((analytics?.expense || 0) / new Date().getDate())}</strong><small>依本月至今估算</small></article></section>
    <div className="analytics-grid">
      <section className="card category-chart"><div className="section-title"><div><span>消費結構</span><h2>分類占比</h2></div></div>{categories.length ? <><div className="donut"><div className="donut-ring" style={{ background: `conic-gradient(${donut})` }} /><div className="donut-label"><span>總支出</span><b>{money(analytics.expense)}</b></div></div><div className="legend">{categories.map((x, i) => <div key={x.category}><i style={{ background: colors[i % colors.length] }} /><span>{x.category}</span><b>{x.percentage}%</b><strong>{money(x.amount)}</strong></div>)}</div></> : <div className="empty-state"><div>◌</div><h3>尚無分析資料</h3><p>新增支出後會自動整理分類占比。</p></div>}</section>
      <section className="card insight-card"><div className="insight-icon">✦</div><span>本月洞察</span><h2>{categories[0] ? `${categories[0].category}是最大支出` : '開始累積你的洞察'}</h2><p>{categories[0] ? `本月在「${categories[0].category}」共花了 ${money(categories[0].amount)}，占總支出的 ${categories[0].percentage}%。` : '每記下一筆，就更靠近適合自己的財務節奏。'}</p><div className="insight-rule"><span>健康提醒</span><b>{savingRate >= 20 ? '你的儲蓄率表現很棒' : '試著將儲蓄率提高到 20%'}</b></div></section>
    </div>
  </div>
}
