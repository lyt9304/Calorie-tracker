// =============================================================
// Calorie Tracker — MongoDB 重置脚本
// 用途：清空所有记录，保留 collection 结构和索引
// 使用方式：
//   mongosh < database/reset.js
// 警告：会删除 records 中的全部数据，不可恢复！
// =============================================================

db = db.getSiblingDB("calorie_tracker");

const count = db.records.countDocuments();
db.records.deleteMany({});

print("✅  已清空 records collection，共删除 " + count + " 条记录");
print("    索引和 schema 校验规则保持不变");
