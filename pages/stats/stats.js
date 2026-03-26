// pages/stats/stats.js
const { getMonthRecords } = require('../../utils/storage')
const { CATEGORIES } = require('../../utils/data')

// 各分类对应颜色
const CAT_COLORS = {
  food:          '#FF7A00',
  transport:     '#34C759',
  shopping:      '#007AFF',
  education:     '#FFCC00',
  housing:       '#5AC8FA',
  entertainment: '#AF52DE',
  medical:       '#FF2D55',
  other_exp:     '#8E8E93',
}

Page({
  data: {
    statusBarHeight: 44,
    year: 0,
    month: 0,
    monthLabel: '',
    totalExpenseText: '0.00',
    totalIncomeText:  '0.00',
    ranking: [],        // [{ name, icon, color, percent, amountText, barWidth }]
    noData: true,
  },

  onLoad() {
    const sys = wx.getSystemInfoSync()
    const now = new Date()
    this.setData({ statusBarHeight: sys.statusBarHeight, year: now.getFullYear(), month: now.getMonth() + 1 })
    this._load()
  },

  onShow() { this._load() },

  _load() {
    const { year, month } = this.data
    const records = getMonthRecords(year, month)

    let totalExpense = 0, totalIncome = 0
    const expMap = {}

    records.forEach(r => {
      if (r.type === 'expense') {
        totalExpense += r.amount
        expMap[r.category] = (expMap[r.category] || 0) + r.amount
      } else {
        totalIncome += r.amount
      }
    })

    const ranking = Object.keys(expMap)
      .map(key => {
        const cat = CATEGORIES[key]
        const pct = totalExpense > 0 ? Math.round(expMap[key] / totalExpense * 100) : 0
        return {
          key,
          name:       cat ? cat.name : '其他',
          icon:       cat ? cat.icon : '📦',
          color:      CAT_COLORS[key] || '#8E8E93',
          percent:    pct,
          amountText: expMap[key].toFixed(2),
          barWidth:   pct,  // percentage for width style
        }
      })
      .sort((a, b) => b.percent - a.percent)

    this.setData({
      monthLabel:       `${month}月`,
      totalExpenseText: totalExpense.toFixed(2),
      totalIncomeText:  totalIncome.toFixed(2),
      ranking,
      noData: totalExpense === 0,
    })

    // 稍后绘制环形图
    if (totalExpense > 0) {
      setTimeout(() => this._drawDonut(ranking, totalExpense), 100)
    }
  },

  _drawDonut(ranking, total) {
    const ctx = wx.createCanvasContext('donut', this)
    const cx = 130, cy = 130, R = 108, r = 68

    let angle = -Math.PI / 2

    // 绘制各分类扇形
    ranking.forEach(item => {
      const sweep = (item.percent / 100) * 2 * Math.PI
      ctx.beginPath()
      ctx.moveTo(cx, cy)
      ctx.arc(cx, cy, R, angle, angle + sweep)
      ctx.closePath()
      ctx.setFillStyle(item.color)
      ctx.fill()
      angle += sweep
    })

    // 灰色补足（合计不足100%时）
    const rest = 100 - ranking.reduce((s, i) => s + i.percent, 0)
    if (rest > 0) {
      const sweep = (rest / 100) * 2 * Math.PI
      ctx.beginPath()
      ctx.moveTo(cx, cy)
      ctx.arc(cx, cy, R, angle, angle + sweep)
      ctx.closePath()
      ctx.setFillStyle('#E5E5EA')
      ctx.fill()
    }

    // 中心白圆（镂空）
    ctx.beginPath()
    ctx.arc(cx, cy, r, 0, 2 * Math.PI)
    ctx.setFillStyle('#fff')
    ctx.fill()

    // 中心文字：总支出
    ctx.setTextAlign('center')
    ctx.setFontSize(22)
    ctx.setFillStyle('#8C8C8C')
    ctx.fillText('总支出', cx, cy - 10)

    ctx.setFontSize(34)
    ctx.setFillStyle('#1C1C1E')
    ctx.fillText(this.data.totalExpenseText, cx, cy + 30)

    ctx.draw()
  },

  prevMonth() {
    let { year, month } = this.data
    month--
    if (month < 1) { month = 12; year-- }
    this.setData({ year, month })
    this._load()
  },

  nextMonth() {
    let { year, month } = this.data
    month++
    if (month > 12) { month = 1; year++ }
    this.setData({ year, month })
    this._load()
  },

  goIndex() { wx.redirectTo({ url: '/pages/index/index' }) },
  goAdd()   { wx.navigateTo({ url: '/pages/add/add' }) },
})
