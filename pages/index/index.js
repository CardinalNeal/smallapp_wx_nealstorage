// pages/index/index.js
const { getRecords, getMonthRecords, deleteRecord } = require('../../utils/storage')
const { CATEGORIES } = require('../../utils/data')

function _fmtDate(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function _fmtTime(ts) {
  const d = new Date(ts)
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

function _dateLabel(dateStr) {
  const now = new Date()
  const yd = new Date(now)
  yd.setDate(now.getDate() - 1)
  if (dateStr === _fmtDate(now)) return '今日'
  if (dateStr === _fmtDate(yd))  return '昨日'
  const [, m, d] = dateStr.split('-')
  return `${parseInt(m)}月${parseInt(d)}日`
}

function _buildGroups(records) {
  const map = {}
  records.forEach(r => {
    if (!map[r.date]) map[r.date] = []
    map[r.date].push(r)
  })
  return Object.keys(map)
    .sort((a, b) => b.localeCompare(a))
    .map(date => ({ date, label: _dateLabel(date), items: map[date] }))
}

Page({
  data: {
    statusBarHeight:    44,
    navBarHeight:       44,
    navBarPaddingRight: 0,
    yearMonth: '',
    summary: { incomeText: '0.00', expenseText: '0.00', balanceText: '0.00' },
    groups: [],
    swipeOpenId: '',   // 当前左滑展开的记录 id
  },

  onLoad() {
    const sys     = wx.getSystemInfoSync()
    const menuBtn = wx.getMenuButtonBoundingClientRect()
    // 导航栏高度 = 胶囊底部 + 胶囊与状态栏的间距（上下对称）
    const navBarHeight = menuBtn.bottom + (menuBtn.top - sys.statusBarHeight)
    // 右侧安全距离 = 屏幕宽度 - 胶囊左边界，再加一点内边距
    const navBarPaddingRight = sys.windowWidth - menuBtn.left + 8

    const now = new Date()
    this.setData({
      statusBarHeight:    sys.statusBarHeight,
      navBarHeight,
      navBarPaddingRight,
      yearMonth: `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`,
    })
  },

  onShow() { this._load() },

  onPullDownRefresh() {
    this._load()
    wx.stopPullDownRefresh()
  },

  _load() {
    const { yearMonth } = this.data
    const [year, month] = yearMonth.split('-')

    // 当月统计
    let income = 0, expense = 0
    getMonthRecords(year, month).forEach(r => {
      r.type === 'income' ? (income += r.amount) : (expense += r.amount)
    })

    // 全部记录（列表展示）
    const enriched = getRecords().map(r => {
      const cat = CATEGORIES[r.category]
      return {
        ...r,
        icon:         cat ? cat.icon : '📦',
        categoryName: cat ? cat.name : '其他',
        timeText:     _fmtTime(r.createdAt),
        title:        r.note || (cat ? cat.name : '其他'),
        amountText:   (r.type === 'income' ? '+' : '-') + r.amount.toFixed(2),
      }
    })

    this.setData({
      summary: {
        incomeText:  income.toFixed(2),
        expenseText: expense.toFixed(2),
        balanceText: (income - expense).toFixed(2),
      },
      groups: _buildGroups(enriched),
    })
  },

  // ── 左滑删除：触摸事件 ──────────────────────────────
  onTouchStart(e) {
    this._ts = {
      x:   e.touches[0].clientX,
      y:   e.touches[0].clientY,
      id:  e.currentTarget.dataset.id,
      dir: null,   // 'h' | 'v'
    }
  },

  onTouchMove(e) {
    const ts = this._ts
    if (!ts) return
    const dx = e.touches[0].clientX - ts.x
    const dy = e.touches[0].clientY - ts.y
    if (!ts.dir) {
      if (Math.abs(dx) < 5 && Math.abs(dy) < 5) return
      ts.dir = Math.abs(dx) >= Math.abs(dy) ? 'h' : 'v'
    }
    if (ts.dir !== 'h') return
    // 右划 → 收起当前展开项
    if (dx > 10 && this.data.swipeOpenId === ts.id) {
      this.setData({ swipeOpenId: '' })
    }
  },

  onTouchEnd(e) {
    const ts = this._ts
    if (!ts || ts.dir !== 'h') return
    const dx = e.changedTouches[0].clientX - ts.x
    if (dx < -50) {
      // 左滑超过 50px → 展开删除按钮
      this.setData({ swipeOpenId: ts.id })
    } else if (dx > 10) {
      // 右划 → 收起
      this.setData({ swipeOpenId: '' })
    }
    this._ts = null
  },

  // 点击非删除区域 → 收起
  onSwipeTap(e) {
    const { id } = e.currentTarget.dataset
    if (this.data.swipeOpenId === id) {
      this.setData({ swipeOpenId: '' })
    }
  },

  // 删除按钮确认
  onDelete(e) {
    const { id } = e.currentTarget.dataset
    wx.showModal({
      title: '删除记录',
      content: '确定要删除这条记录吗？',
      confirmColor: '#FF3B30',
      success: res => {
        if (!res.confirm) return
        deleteRecord(id)
        this.setData({ swipeOpenId: '' })
        this._load()
        wx.showToast({ title: '已删除', icon: 'success' })
      },
    })
  },

  onQuickNav(e) {
    const { type } = e.currentTarget.dataset
    if (type === 'stats') {
      wx.redirectTo({ url: '/pages/stats/stats' })
    } else {
      wx.showToast({ title: '敬请期待', icon: 'none' })
    }
  },

  goAdd()   { wx.navigateTo({ url: '/pages/add/add' }) },
  goStats() { wx.redirectTo({ url: '/pages/stats/stats' }) },
})
