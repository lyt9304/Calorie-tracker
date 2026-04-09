// =============================================================
// Calorie Tracker — MongoDB 初始化脚本
// 使用方式：
//   mongosh < database/init.js
//   或
//   mongosh mongodb://localhost:27017 database/init.js
// =============================================================

// ── 1. 切换/创建数据库 ────────────────────────────────────────
db = db.getSiblingDB("calorie_tracker");
print("[1/4] 已切换到数据库: calorie_tracker");

// ── 2. 创建 records collection + JSON Schema 校验 ─────────────
db.createCollection("records", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["date", "mealType", "foods", "totalCalories", "createdAt"],
      properties: {
        date: {
          bsonType: "string",
          pattern: "^\\d{4}-\\d{2}-\\d{2}$",
          description: "日期字符串，格式 YYYY-MM-DD，必填",
        },
        mealType: {
          bsonType: "string",
          enum: ["breakfast", "lunch", "dinner", "snack"],
          description: "餐次类型，必须是四种之一",
        },
        foods: {
          bsonType: "array",
          minItems: 1,
          description: "食物列表，至少包含一项",
          items: {
            bsonType: "object",
            required: ["name", "weight", "calories"],
            properties: {
              name: {
                bsonType: "string",
                description: "食物名称",
              },
              weight: {
                bsonType: "int",
                minimum: 1,
                description: "重量（克），正整数",
              },
              calories: {
                bsonType: "int",
                minimum: 0,
                description: "热量（千卡），非负整数",
              },
            },
          },
        },
        totalCalories: {
          bsonType: "int",
          minimum: 0,
          description: "本条记录热量合计（冗余字段），非负整数",
        },
        imageUrl: {
          bsonType: "string",
          description: "图片路径（可选，v1 暂不使用）",
        },
        createdAt: {
          bsonType: "date",
          description: "创建时间",
        },
        updatedAt: {
          bsonType: "date",
          description: "更新时间（可选）",
        },
      },
    },
  },
  validationLevel: "moderate",   // moderate: 仅校验新增和更新的文档
  validationAction: "error",     // error: 不合规则直接报错
});
print("[2/4] 已创建 collection: records（含 JSON Schema 校验）");

// ── 3. 创建索引 ───────────────────────────────────────────────
// 3-1. 按日期查询（最高频）
db.records.createIndex(
  { date: 1 },
  { name: "idx_date" }
);

// 3-2. 按日期 + 餐次联合查询（日记页按餐次分组）
db.records.createIndex(
  { date: 1, mealType: 1 },
  { name: "idx_date_mealType" }
);

// 3-3. 按创建时间排序（同一餐次内按时间排列）
db.records.createIndex(
  { createdAt: -1 },
  { name: "idx_createdAt_desc" }
);

print("[3/4] 已创建索引: idx_date / idx_date_mealType / idx_createdAt_desc");

// ── 4. 写入种子数据（方便本地开发调试）─────────────────────────
const today = new Date().toISOString().slice(0, 10); // "2026-04-08"

db.records.insertMany([
  {
    date: today,
    mealType: "breakfast",
    foods: [
      { name: "燕麦粥", weight: 300, calories: 210 },
      { name: "香蕉",   weight: 120, calories: 90  },
    ],
    totalCalories: 300,
    createdAt: new Date(),
  },
  {
    date: today,
    mealType: "lunch",
    foods: [
      { name: "米饭",   weight: 200, calories: 260 },
      { name: "红烧肉", weight: 150, calories: 520 },
    ],
    totalCalories: 780,
    createdAt: new Date(),
  },
]);

print("[4/4] 已写入种子数据（今日早餐 + 午餐各一条）");

// ── 完成 ──────────────────────────────────────────────────────
print("");
print("✅  初始化完成！");
print("    数据库 : calorie_tracker");
print("    集合   : records");
print("    索引   : 3 个");
print("    种子   : 2 条");
print("");
print("验证命令：");
print("    mongosh calorie_tracker --eval \"db.records.find().pretty()\"");
