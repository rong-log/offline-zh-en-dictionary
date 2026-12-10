/**
 * 增量补丁：直接在现有 data/dict.json 上应用前端术语覆盖表，无需重新下载 CC-CEDICT 源文件。
 *
 * 用法：
 *   node scripts/patch-dict.js
 *
 * 行为：
 *   - 对覆盖表中的每个词条：
 *     - 已存在：仅保留覆盖表指定的候选释义（剔除词典原生的噪音释义），保留原拼音
 *     - 不存在（如组合短语"删除操作""是否完成"）：作为新词条插入，拼音留空
 *   - 更新 meta.maxKeyLen、meta.builtAt，并写回 data/dict.json
 *
 * 说明：覆盖表命中的词只保留覆盖候选，是为了让 Ctrl+Y 的候选列表干净，
 * 不被词典原生的同义词（如"用户"的 consumer/customer）干扰。
 */
const fs = require("fs");
const path = require("path");
const { FRONTEND_OVERRIDES } = require("./frontend-overrides");

const dictFile = path.join(__dirname, "..", "data", "dict.json");
const dict = JSON.parse(fs.readFileSync(dictFile, "utf8"));

let inserted = 0;
let updated = 0;

for (const [word, senses] of FRONTEND_OVERRIDES) {
  const existing = dict.words[word];
  if (existing) {
    // 覆盖词：只保留覆盖表候选，剔除词典原生噪音释义
    const pinyin = existing[0];
    dict.words[word] = [pinyin, ...senses];
    updated += 1;
  } else {
    dict.words[word] = ["", ...senses];
    inserted += 1;
  }
}

const maxKeyLen = Object.keys(dict.words).reduce((max, key) => Math.max(max, key.length), 0);
dict.meta.maxKeyLen = maxKeyLen;
dict.meta.builtAt = new Date().toISOString();

fs.writeFileSync(dictFile, JSON.stringify(dict));

const sizeMb = (fs.statSync(dictFile).size / 1024 / 1024).toFixed(2);
console.log(
  `补丁完成：更新 ${updated} 条，新增 ${inserted} 条，最长词 ${maxKeyLen} 字，` +
    `输出 ${sizeMb} MB`
);
