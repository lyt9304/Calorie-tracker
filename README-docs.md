# 热量追踪器（Calorie Tracker）— 产品与技术文档

> 版本：v1.0-draft  
> 日期：2026-04-08  
> 技术栈：Next.js 14 (App Router) + Koa.js + MongoDB + TypeScript + Claude Vision API

---

## 一、产品概述

### 1.1 核心价值

用户拍一张饭菜照片，应用自动识别食物成分与热量，并按三餐维度记录到每日日志，方便追踪饮食习惯。

### 1.2 用户故事

| 编号 | 故事 |
|------|------|
| US-01 | 作为用户，我希望上传一张食物照片，系统自动识别出食物名称和热量 |
| US-02 | 作为用户，我希望在保存前能手动修改 AI 识别结果（食物名/克数/热量） |
| US-03 | 作为用户，我希望将记录归类到早餐/午餐/晚餐/加餐 |
| US-04 | 作为用户，我希望查看某一天所有餐次的热量汇总 |
| US-05 | 作为用户，我希望通过日历视图回顾历史记录 |
| US-06 | 作为用户，我希望删除某一条记录 |

### 1.3 范围边界（v1.0）

**包含：**
- 图片上传 → Claude Vision 分析 → 可编辑确认 → 存库
- 按日期 + 餐次查看记录
- 每日热量总计
- 删除记录
- 本地单设备使用（无用户系统）

**不包含（后续版本）：**
- 用户注册/登录
- 每日热量目标设定
- 历史趋势图表
- 导出功能

---

## 二、页面与交互设计

### 2.1 页面结构

```
/                   首页 → 重定向到今日记录
/diary              今日日记页（核心页面）
/diary/[date]       历史某天日记页
/analyze            图片上传 & 分析页（可作为 Modal 或独立页）
```

### 2.2 页面详情

#### 今日日记页（`/diary`）

```
┌─────────────────────────────────────┐
│  📅  2026年4月8日（今天）     [+ 记录] │
├─────────────────────────────────────┤
│  🌅 早餐                  450 kcal  │
│  ├─ 燕麦粥 300g            210 kcal │
│  └─ 香蕉 1根               90 kcal  │
│  ☀️  午餐                  780 kcal │
│  ├─ 米饭 200g              260 kcal │
│  └─ 红烧肉 150g            520 kcal │
│  🌙 晚餐                   ——       │
│  🍎 加餐                   ——       │
├─────────────────────────────────────┤
│  今日合计         1,230 / —— kcal  │
└─────────────────────────────────────┘
```

- 点击 `[+ 记录]` 打开分析流程
- 每条记录右侧有删除按钮
- 顶部有日期导航（← 昨天 | 今天 | 明天 →）

#### 分析流程（弹窗 / 抽屉）

```
步骤 1：上传图片
  → 拖拽或点击选择照片（支持 jpg/png/webp，最大 10MB）
  → 图片预览

步骤 2：AI 分析中
  → 骨架屏 + 进度动画
  → 调用后端 /api/analyze

步骤 3：确认与编辑结果
  ┌──────────────────────────────────┐
  │ 识别到以下食物：                 │
  │                                  │
  │ [食物名称]    [克数]   [热量]    │
  │ 米饭          ✎200g   ✎260kcal  │
  │ 红烧肉        ✎150g   ✎520kcal  │
  │ [+ 添加一行]                     │
  │                                  │
  │ 餐次：[早餐▼]                   │
  │ 日期：[今天▼]                   │
  │                                  │
  │         [取消]    [保存记录]     │
  └──────────────────────────────────┘

步骤 4：保存成功
  → Toast 提示 + 关闭弹窗 + 刷新日记页
```

---

## 三、技术架构

### 3.1 整体架构图

```
┌─────────────────────────────────────────────────┐
│                   Browser                        │
│  Next.js 14 App Router (TypeScript)              │
│  ┌──────────┐  ┌──────────┐  ┌──────────────┐   │
│  │ /diary   │  │/diary/   │  │  分析弹窗     │   │
│  │ (今日)   │  │ [date]   │  │  (上传+编辑) │   │
│  └────┬─────┘  └────┬─────┘  └──────┬───────┘   │
│       │              │               │            │
│       └──────────────┴───────────────┘            │
│                      │ HTTP / fetch               │
└──────────────────────┼─────────────────────────── ┘
                        │
┌──────────────────────┼─────────────────────────── ┐
│              Koa.js API Server (TypeScript)        │
│                                                    │
│  POST /api/analyze   → Claude Vision → JSON        │
│  POST /api/records   → 存入 MongoDB               │
│  GET  /api/records   → 按日期查询                 │
│  DELETE /api/records/:id → 删除                   │
│                                                    │
└──────────────────────┬─────────────────────────── ┘
                        │
              ┌─────────┴────────┐
              │                  │
       MongoDB (本地)     Anthropic API
       calorie_db         claude-sonnet
       └─ records                (Claude Vision)
```

### 3.2 目录结构

```
calorie-tracker/
├── frontend/                        # Next.js 14 项目
│   ├── src/
│   │   ├── app/
│   │   │   ├── layout.tsx           # 根布局
│   │   │   ├── page.tsx             # / → redirect /diary
│   │   │   ├── diary/
│   │   │   │   ├── page.tsx         # 今日日记
│   │   │   │   └── [date]/
│   │   │   │       └── page.tsx     # 历史日记
│   │   │   └── globals.css
│   │   ├── components/
│   │   │   ├── MealSection.tsx      # 单个餐次区块
│   │   │   ├── FoodItem.tsx         # 单条食物记录
│   │   │   ├── AnalyzeModal.tsx     # 上传+分析+编辑弹窗
│   │   │   ├── ImageUploader.tsx    # 拖拽上传组件
│   │   │   ├── EditableTable.tsx    # AI 结果可编辑表格
│   │   │   ├── DateNav.tsx          # 日期导航
│   │   │   └── CalorieSummary.tsx   # 热量汇总卡片
│   │   ├── hooks/
│   │   │   ├── useRecords.ts        # 获取/刷新记录
│   │   │   └── useAnalyze.ts        # 图片分析调用
│   │   ├── lib/
│   │   │   └── api.ts               # 封装对后端的 fetch 请求
│   │   └── types/
│   │       └── index.ts             # 共享类型定义
│   ├── public/
│   ├── next.config.ts
│   ├── tsconfig.json
│   └── package.json
│
├── backend/                         # Koa.js 项目
│   ├── src/
│   │   ├── app.ts                   # Koa 实例 & 中间件注册
│   │   ├── server.ts                # 启动入口
│   │   ├── config/
│   │   │   └── index.ts             # 环境变量读取
│   │   ├── routes/
│   │   │   ├── index.ts             # 路由汇总
│   │   │   ├── analyze.ts           # POST /api/analyze
│   │   │   └── records.ts           # CRUD /api/records
│   │   ├── controllers/
│   │   │   ├── analyzeController.ts
│   │   │   └── recordsController.ts
│   │   ├── services/
│   │   │   ├── claudeService.ts     # Claude Vision API 调用
│   │   │   └── recordsService.ts    # MongoDB CRUD 逻辑
│   │   ├── models/
│   │   │   └── Record.ts            # Mongoose Schema & Model
│   │   ├── middleware/
│   │   │   ├── errorHandler.ts      # 统一错误处理
│   │   │   └── validate.ts          # 请求参数校验
│   │   └── types/
│   │       └── index.ts             # 后端类型定义
│   ├── tsconfig.json
│   └── package.json
│
├── database/
│   ├── init.js                      # 初始化脚本（建库/索引/种子数据）
│   └── reset.js                     # 重置脚本（清空记录，保留结构）
├── .env.example                     # 环境变量模板
└── README.md
```

---

## 四、数据模型

### 4.1 MongoDB Collection：`records`

```typescript
// 单条食物项
interface FoodItem {
  name: string;       // 食物名称，如 "米饭"
  weight: number;     // 克数，如 200
  calories: number;   // 热量（kcal），如 260
}

// 一次记录（一张照片对应一条记录，可含多种食物）
interface Record {
  _id: ObjectId;
  date: string;              // "2026-04-08"（本地日期，方便按天查询）
  mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  foods: FoodItem[];         // 该次识别到的所有食物
  totalCalories: number;     // foods 的热量之和（冗余存储，方便聚合）
  imageUrl?: string;         // 可选：存储上传图片路径（v1 可不实现）
  createdAt: Date;
  updatedAt: Date;
}
```

### 4.2 索引设计

```javascript
// 按日期查询是最高频操作，建立索引
db.records.createIndex({ date: 1 })
// 按日期 + 餐次联合查询
db.records.createIndex({ date: 1, mealType: 1 })
// 按创建时间排序（同一餐次内按时间排列）
db.records.createIndex({ createdAt: -1 })
```

### 4.3 数据库初始化脚本

脚本位于 `database/` 目录，使用 `mongosh` 执行：

```bash
# 初始化（建库 + collection + 索引 + 种子数据）
mongosh < database/init.js

# 清空所有记录（保留结构和索引，适合重新调试）
mongosh < database/reset.js
```

**`init.js` 做了什么：**

| 步骤 | 内容 |
|------|------|
| 1 | 切换到 `calorie_tracker` 数据库（不存在则自动创建） |
| 2 | 创建 `records` collection 并附加 JSON Schema 校验规则 |
| 3 | 创建 3 个索引：`idx_date` / `idx_date_mealType` / `idx_createdAt_desc` |
| 4 | 写入今日早餐 + 午餐两条种子数据，方便本地调试 |

**JSON Schema 校验规则（`validationLevel: moderate`）：**
- `date` 必须是 `YYYY-MM-DD` 格式字符串
- `mealType` 只允许 `breakfast` / `lunch` / `dinner` / `snack`
- `foods` 数组至少有 1 项，每项必须包含 `name`（string）、`weight`（正整数，克）、`calories`（非负整数，千卡）
- `totalCalories` 必须是非负整数

---

## 五、API 设计

### 5.1 接口列表

| 方法 | 路径 | 功能 |
|------|------|------|
| POST | `/api/analyze` | 上传图片，返回 AI 识别结果 |
| GET | `/api/records?date=2026-04-08` | 查询某天的所有记录 |
| POST | `/api/records` | 保存一条记录 |
| DELETE | `/api/records/:id` | 删除一条记录 |

### 5.2 接口详情

#### POST `/api/analyze`

请求体（`multipart/form-data`）：
```
image: File   # 图片文件
```

成功响应 `200`：
```json
{
  "foods": [
    { "name": "米饭", "weight": 200, "calories": 260 },
    { "name": "红烧肉", "weight": 150, "calories": 520 }
  ]
}
```

错误响应 `422`（识别失败，如图片中没有食物）：
```json
{
  "error": "NO_FOOD_DETECTED",
  "message": "图片中未检测到食物，请重新上传"
}
```

#### GET `/api/records?date=2026-04-08`

成功响应 `200`：
```json
{
  "date": "2026-04-08",
  "totalCalories": 1230,
  "meals": {
    "breakfast": [
      {
        "_id": "abc123",
        "mealType": "breakfast",
        "foods": [
          { "name": "燕麦粥", "weight": 300, "calories": 210 },
          { "name": "香蕉", "weight": 120, "calories": 90 }
        ],
        "totalCalories": 300,
        "createdAt": "2026-04-08T07:30:00Z"
      }
    ],
    "lunch": [...],
    "dinner": [],
    "snack": []
  }
}
```

#### POST `/api/records`

请求体（`application/json`）：
```json
{
  "date": "2026-04-08",
  "mealType": "lunch",
  "foods": [
    { "name": "米饭", "weight": 200, "calories": 260 },
    { "name": "红烧肉", "weight": 150, "calories": 520 }
  ]
}
```

成功响应 `201`：
```json
{
  "_id": "xyz789",
  "date": "2026-04-08",
  "mealType": "lunch",
  "foods": [...],
  "totalCalories": 780,
  "createdAt": "2026-04-08T12:15:00Z"
}
```

#### DELETE `/api/records/:id`

成功响应 `200`：
```json
{ "success": true }
```

---

## 六、Claude Vision 集成

### 6.1 调用方式

- 模型：`claude-sonnet-4-5`
- 图片格式：base64 编码后作为 `image` 类型消息传入
- 后端收到图片后，读取为 Buffer，转 base64，直接调用 Anthropic SDK

### 6.2 Prompt 设计

```
你是一个专业的营养师助手。请分析这张食物照片，识别其中的所有食物，
并估算每种食物的重量（克）和热量（千卡/kcal）。

请严格按照以下 JSON 格式返回，不要包含任何其他文字：
{
  "foods": [
    {
      "name": "食物名称（中文）",
      "weight": 数字（克，整数）,
      "calories": 数字（千卡，整数）
    }
  ]
}

注意：
1. 如果图片中没有食物，返回 { "foods": [] }
2. 热量基于常见的营养数据库估算
3. 重量根据视觉比例合理估算，标准碗/盘作为参考
4. 每种食物单独列出，不要合并
```

### 6.3 响应解析策略

1. 提取响应中的 JSON 字符串（用正则 `/\{[\s\S]*\}/` 容错提取）
2. 解析后校验 `foods` 数组格式
3. 若 `foods` 为空数组，返回 `NO_FOOD_DETECTED` 错误给前端

---

## 七、环境变量

`.env.example`：
```bash
# 后端
ANTHROPIC_API_KEY=sk-ant-xxxx
MONGODB_URI=mongodb://localhost:27017/calorie_tracker
PORT=3001

# 前端
NEXT_PUBLIC_API_BASE_URL=http://localhost:3001
```

---

## 八、本地开发启动

### 前提条件

- Node.js 20+
- MongoDB 本地实例（默认端口 27017）
- Anthropic API Key

### 启动步骤

```bash
# 克隆项目
git clone ...
cd calorie-tracker

# 1. 启动后端
cd backend
cp ../.env.example .env   # 填写 ANTHROPIC_API_KEY
npm install
npm run dev               # 监听 localhost:3001

# 2. 启动前端（新终端）
cd ../frontend
cp ../.env.example .env.local
npm install
npm run dev               # 监听 localhost:3000

# 3. 访问
open http://localhost:3000
```

---

## 九、技术选型说明

| 决策点 | 选择 | 原因 |
|--------|------|------|
| 前端框架 | Next.js 14 App Router | 用户指定；Server Components 简化数据获取 |
| 后端框架 | Koa.js | 用户指定；轻量、中间件模型简洁 |
| 数据库 | MongoDB + Mongoose | 用户指定；food 数组结构天然适合文档模型 |
| 语言 | TypeScript（全栈） | 用户指定；类型共享减少前后端协作错误 |
| AI 图像识别 | Claude Vision (claude-sonnet-4-5) | 用户指定；识别准确率高，中文食物支持好 |
| 图片传输 | multipart/form-data | 标准文件上传方式，Koa 配合 @koa/multer 处理 |
| 图片存储 | v1 不持久化图片 | 简化实现；图片仅用于 AI 分析，不长期保存 |
| 跨域处理 | Koa 配置 CORS | 前端 3000 调后端 3001，需要显式允许 |

---

## 十、关键风险与注意事项

| 风险 | 缓解措施 |
|------|----------|
| Claude Vision 识别结果格式不稳定 | JSON 容错提取 + 字段校验 + 识别失败提示用户重试 |
| 图片过大导致 API 超时 | 前端限制 10MB，上传前压缩到合适尺寸（Canvas resize） |
| MongoDB 未启动 | 后端启动时检查连接，失败则打印清晰错误信息 |
| API Key 泄露 | Key 只存后端 `.env`，前端不接触 Anthropic API |
| 热量估算不准确 | 这是 AI 估算的局限性，在 UI 上说明"仅供参考" |
