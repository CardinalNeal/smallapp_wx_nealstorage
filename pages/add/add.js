// pages/add/add.js
const { saveRecord } = require('../../utils/storage')

const EXPENSE_CATS = [
  { key: 'food',          name: '餐饮', icon: '🍜' },
  { key: 'transport',     name: '交通', icon: '🚌' },
  { key: 'shopping',      name: '购物', icon: '🛍️' },
  { key: 'education',     name: '学习', icon: '📚' },
  { key: 'housing',       name: '住房', icon: '🏠' },
  { key: 'entertainment', name: '娱乐', icon: '🎮' },
  { key: 'medical',       name: '医疗', icon: '💊' },
  { key: 'other_exp',     name: '其他', icon: '📦' },
]

const INCOME_CATS = [
  { key: 'salary',     name: '工资', icon: '💰' },
  { key: 'bonus',      name: '奖金', icon: '🎁' },
  { key: 'investment', name: '理财', icon: '📈' },
  { key: 'other_inc',  name: '其他', icon: '💵' },
]

function _today() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

Page({
  data: {
    activeTab: 'expense',
    categories: EXPENSE_CATS,
    selectedCategory: 'food',
    amountStr: '',
    note: '',
    date: _today(),
    dateDay: String(new Date().getDate()),
  },

  // ── Tab 切换 ──
  onTabTap(e) {
    const tab = e.currentTarget.dataset.tab
    if (tab === this.data.activeTab) return
    const cats = tab === 'expense' ? EXPENSE_CATS : INCOME_CATS
    this.setData({ activeTab: tab, categories: cats, selectedCategory: cats[0].key })
  },

  // ── 分类选择 ──
  onCategoryTap(e) {
    this.setData({ selectedCategory: e.currentTarget.dataset.key })
  },

  // ── 数字键盘 ──
  onKey(e) {
    const key = e.currentTarget.dataset.key
    let { amountStr } = this.data

    if (key === 'del') {
      amountStr = amountStr.slice(0, -1)
    } else if (key === '.') {
      if (!amountStr.includes('.')) {
        amountStr = amountStr ? amountStr + '.' : '0.'
      }
    } else {
      // digit
      if (amountStr.includes('.')) {
        if (amountStr.split('.')[1].length >= 2) return
      }
      if (amountStr === '0') amountStr = key
      else amountStr += key
      if (amountStr.replace('.', '').length > 8) return
    }
    this.setData({ amountStr })
  },

  // ── 日期选择（通过隐藏 picker 触发）──
  onDateChange(e) {
    const date = e.detail.value
    this.setData({
      date,
      dateDay: String(parseInt(date.split('-')[2])),
    })
  },

  // ── 备注输入 ──
  onNoteInput(e) {
    this.setData({ note: e.detail.value })
  },

  // ── 完成保存 ──
  onDone() {
    const { activeTab, selectedCategory, amountStr, note, date } = this.data
    const amount = parseFloat(amountStr)

    if (!amountStr || isNaN(amount) || amount <= 0) {
      wx.showToast({ title: '请输入金额', icon: 'none' })
      return
    }

    saveRecord({
      amount: parseFloat(amount.toFixed(2)),
      type: activeTab,
      category: selectedCategory,
      note: note.trim(),
      date,
    })

    wx.showToast({ title: '保存成功', icon: 'success' })
    setTimeout(() => wx.navigateBack(), 800)
  },
})
