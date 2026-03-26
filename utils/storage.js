// utils/storage.js —— 数据存储工具层
const STORAGE_KEY = 'records'

/**
 * 生成唯一 ID（时间戳 + 随机数）
 */
function _genId() {
  return Date.now() + '_' + Math.floor(Math.random() * 10000)
}

/**
 * 读取本地存储的原始记录数组
 */
function _read() {
  return wx.getStorageSync(STORAGE_KEY) || []
}

/**
 * 将记录数组写回本地存储
 */
function _write(list) {
  wx.setStorageSync(STORAGE_KEY, list)
}

/**
 * 保存一条记录
 * 若 record 没有 id，自动补充唯一 id 和 createdAt
 * @param {Object} record
 * @returns {Object} 已保存的完整记录
 */
function saveRecord(record) {
  const list = _read()
  const full = Object.assign({}, record, {
    id: record.id || _genId(),
    createdAt: record.createdAt || Date.now(),
  })
  list.push(full)
  _write(list)
  return full
}

/**
 * 获取所有记录，按 createdAt 降序排列
 * @returns {Array}
 */
function getRecords() {
  return _read().sort((a, b) => b.createdAt - a.createdAt)
}

/**
 * 删除指定 id 的记录
 * @param {string} id
 */
function deleteRecord(id) {
  _write(_read().filter(r => r.id !== id))
}

/**
 * 获取指定年月的记录，按日期降序
 * @param {number|string} year   例如 2026
 * @param {number|string} month  例如 3（不需要补零）
 * @returns {Array}
 */
function getMonthRecords(year, month) {
  const prefix = `${year}-${String(month).padStart(2, '0')}`
  return _read()
    .filter(r => r.date && r.date.startsWith(prefix))
    .sort((a, b) => {
      // 先按日期降序，同一天按 createdAt 降序
      if (b.date !== a.date) return b.date.localeCompare(a.date)
      return b.createdAt - a.createdAt
    })
}

module.exports = { saveRecord, getRecords, deleteRecord, getMonthRecords }
