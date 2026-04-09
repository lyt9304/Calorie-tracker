# 热量追踪器 (Calorie Tracker)

上传一张食物照片，自动识别成分与热量，按三餐维度记录每日饮食。

## 技术栈

- **前端**：Next.js 14 (App Router) + TypeScript + Tailwind CSS
- **后端**：Koa.js + TypeScript
- **数据库**：MongoDB + Mongoose
- **AI**：Claude Vision API (`claude-sonnet-4-5`)

## 快速开始

### 前提条件

- Node.js 20+
- MongoDB 本地实例运行在 `localhost:27017`
- Anthropic API Key

### 1. 初始化数据库

```bash
mongosh < database/init.js
```

### 2. 启动后端

```bash
cd backend
cp ../.env.example .env
# 编辑 .env，填写 ANTHROPIC_API_KEY
npm install
npm run dev
# → http://localhost:3001
```

### 3. 启动前端

```bash
cd frontend
cp ../.env.example .env.local
npm install
npm run dev
# → http://localhost:3000
```

## 项目结构

```
calorie-tracker/
├── frontend/        # Next.js 14 前端
├── backend/         # Koa.js 后端 API
├── database/        # MongoDB 初始化脚本
└── .env.example     # 环境变量模板
```

## API 接口

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/api/analyze` | 上传图片，Claude Vision 识别食物 |
| GET | `/api/records?date=YYYY-MM-DD` | 查询某天记录 |
| POST | `/api/records` | 保存一条饮食记录 |
| DELETE | `/api/records/:id` | 删除一条记录 |

> 热量数据由 AI 估算，仅供参考。
