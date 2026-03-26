# 记账本小程序

一款基于微信小程序原生语法开发的个人记账工具，支持收支记录、分类管理、月度统计，界面简洁清爽。

---

## 页面预览

| 明细页 | 记一笔 | 统计页 |
|:------:|:------:|:------:|
| 月度汇总黑卡 + 按日期分组记录列表 | 自定义数字键盘 + 分类宫格 | Canvas 环形图 + 分类排行榜 |

---

## 功能特性

### 明细页（首页）
- 黑色月度统计卡片，显示**本月收入 / 支出 / 结余**
- 快捷入口：报表、资产、预算、设置
- 记录列表按日期分组（今日 / 昨日 / M月D日）
- **左滑记录**露出红色删除按钮，点击二次确认后删除
- 下拉刷新重新加载数据

### 记一笔页
- 顶部分段控件切换**支出 / 收入**
- 自定义数字键盘输入金额（支持小数，最多两位）
- 8 种支出分类 / 4 种收入分类，选中项橙色高亮
- 支持填写备注
- 右侧日历按钮选择记账日期，默认今天
- 橙色**完成**按钮保存并返回

### 统计页
- 月份切换（前 / 后翻月）
- Canvas 绘制**环形图**，按分类配色展示支出占比
- 本月收入汇总小卡
- 支出分类**排行榜**，进度条 + 百分比

---

## 数据结构

每条记录存储于微信本地缓存（`wx.setStorageSync`），结构如下：

```js
{
  id:        "1711111111111_4321",  // 时间戳_随机数，唯一标识
  amount:    32.00,                  // 金额（Number，保留两位小数）
  type:      "expense",             // "expense" 支出 | "income" 收入
  category:  "food",                // 分类 key，见下方分类表
  note:      "星巴克咖啡",           // 备注（可为空字符串）
  date:      "2026-03-26",          // 记账日期 YYYY-MM-DD
  createdAt: 1711111111111,         // 创建时间戳（ms），用于排序
}
```

### 分类表

| 类型 | Key | 显示名 | 图标 |
|------|-----|--------|------|
| 支出 | `food` | 餐饮 | 🍜 |
| 支出 | `transport` | 交通 | 🚌 |
| 支出 | `shopping` | 购物 | 🛍️ |
| 支出 | `education` | 学习 | 📚 |
| 支出 | `housing` | 住房 | 🏠 |
| 支出 | `entertainment` | 娱乐 | 🎮 |
| 支出 | `medical` | 医疗 | 💊 |
| 支出 | `other_exp` | 其他 | 📦 |
| 收入 | `salary` | 工资 | 💰 |
| 收入 | `bonus` | 奖金 | 🎁 |
| 收入 | `investment` | 理财 | 📈 |
| 收入 | `other_inc` | 其他 | 💵 |

---

## 项目结构

```
├── app.js                   # 小程序入口，初始化本地存储
├── app.json                 # 全局配置，注册三个页面
├── app.wxss                 # 全局基础样式
│
├── utils/
│   ├── storage.js           # 数据读写封装（增删查）
│   └── data.js              # 分类配置表 CATEGORIES
│
└── pages/
    ├── index/               # 明细首页
    │   ├── index.js
    │   ├── index.wxml
    │   ├── index.wxss
    │   └── index.json       # navigationStyle: custom
    │
    ├── add/                 # 记一笔
    │   ├── add.js
    │   ├── add.wxml
    │   ├── add.wxss
    │   └── add.json
    │
    └── stats/               # 收支统计
        ├── stats.js
        ├── stats.wxml
        ├── stats.wxss
        └── stats.json       # navigationStyle: custom
```

---

## 工具函数（utils/storage.js）

| 函数 | 说明 |
|------|------|
| `saveRecord(record)` | 保存一条记录，自动补充 `id` 和 `createdAt` |
| `getRecords()` | 获取所有记录，按 `createdAt` 降序排列 |
| `deleteRecord(id)` | 按 id 删除一条记录 |
| `getMonthRecords(year, month)` | 获取指定年月的记录，先按日期后按时间降序 |

---

## 本地运行

1. 克隆或下载本项目
2. 打开**微信开发者工具**，选择「导入项目」
3. 填入自己的 AppID（或使用测试号）
4. 点击「编译」即可在模拟器中预览

> 基础库版本建议 **≥ 2.16.0**

---

## 技术说明

- **框架**：微信小程序原生（无第三方框架）
- **数据持久化**：`wx.setStorageSync / wx.getStorageSync`，无需后端
- **图表**：Canvas 2D（`wx.createCanvasContext`）绘制环形图
- **导航栏**：明细页 / 统计页使用 `navigationStyle: custom`，通过 `wx.getMenuButtonBoundingClientRect()` 精确避让胶囊按钮
- **左滑删除**：原生 `touchstart / touchmove / touchend` 手势实现，水平位移 ≥ 50px 触发

# smallapp_wx_nealstorage
自己开发的微信小程序demo
