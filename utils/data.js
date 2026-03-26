/** 分类配置表 */
const CATEGORIES = {
  // 支出
  food:          { name: '餐饮', icon: '🍜', type: 'expense' },
  transport:     { name: '交通', icon: '🚌', type: 'expense' },
  shopping:      { name: '购物', icon: '🛍️', type: 'expense' },
  education:     { name: '学习', icon: '📚', type: 'expense' },
  housing:       { name: '住房', icon: '🏠', type: 'expense' },
  entertainment: { name: '娱乐', icon: '🎮', type: 'expense' },
  medical:       { name: '医疗', icon: '💊', type: 'expense' },
  other_exp:     { name: '其他', icon: '📦', type: 'expense' },
  // 收入
  salary:        { name: '工资', icon: '💰', type: 'income' },
  bonus:         { name: '奖金', icon: '🎁', type: 'income' },
  investment:    { name: '理财', icon: '📈', type: 'income' },
  other_inc:     { name: '其他', icon: '💵', type: 'income' },
}

/** 将记录列表按 date 字段分组，返回 [{ date, items }] 降序 */
function groupByDate(records) {
  const map = {}
  records.forEach(r => {
    if (!map[r.date]) map[r.date] = []
    map[r.date].push(r)
  })
  return Object.keys(map)
    .sort((a, b) => b.localeCompare(a))
    .map(date => ({ date, items: map[date] }))
}

module.exports = { CATEGORIES, groupByDate }
