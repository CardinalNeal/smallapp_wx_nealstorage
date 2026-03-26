// app.js
App({
  onLaunch() {
    // 初始化本地存储（若无数据则写入示例数据）
    const records = wx.getStorageSync('records')
    if (!records) {
      wx.setStorageSync('records', [])
    }
  },

  globalData: {}
})
