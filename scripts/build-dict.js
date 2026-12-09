/**
 * 将 CC-CEDICT 原始文件（cedict_ts.u8）构建为插件使用的离线索引 data/dict.json
 *
 * 用法：
 *   node scripts/build-dict.js <cedict_ts.u8 路径>
 *
 * 输出结构：
 *   {
 *     meta:    { source, license, entryCount, builtAt, maxKeyLen },
 *     words:   { "门诊": ["mén zhěn", "outpatient service", ...] },  // [0] 为拼音，其余为英文释义
 *     aliases: { "門診": "门诊" }                                      // 繁体 -> 简体
 *   }
 */
const fs = require("fs");
const path = require("path");

const input = process.argv[2];
if (!input) {
  console.error("用法: node scripts/build-dict.js <cedict_ts.u8 路径>");
  process.exit(1);
}

const ENTRY_RE = /^(\S+)\s+(\S+)\s+\[([^\]]*)\]\s*\/(.+)\/\s*$/;
const HAN_PAIR_RE = /(\p{Script=Han}+)\|(\p{Script=Han}+)/gu;
const HAN_PINYIN_RE = /(\p{Script=Han}+)\[[^\]]*\]/gu;
const BRACKET_RE = /\[([^\]]*)\]/gu;
const SYLLABLE_RE = /([a-zA-Z:]+)([1-5])/gu;
const MEASURE_WORD_RE = /^CL[:：]/;
const MAX_SENSES = 8;

// 前端开发术语覆盖表：命中即用指定英文，绕开词典的字面释义
// 值 = [首选英文（直接作为小驼峰首项）, 备用英文...]
const FRONTEND_OVERRIDES = new Map([
  ["权限", ["permission", "privilege"]],
  ["配置", ["config", "configuration"]],
  ["获取", ["get", "fetch"]],
  ["查询", ["query", "search"]],
  ["列表", ["list"]],
  ["任务", ["task"]],
  ["数据", ["data"]],
  ["信息", ["info", "information"]],
  ["用户", ["user"]],
  ["角色", ["role"]],
  ["按钮", ["button"]],
  ["管理", ["manage", "management"]],
  ["删除", ["delete", "remove"]],
  ["新增", ["add", "create"]],
  ["创建", ["create"]],
  ["编辑", ["edit"]],
  ["更新", ["update"]],
  ["保存", ["save"]],
  ["加载", ["load"]],
  ["查询", ["query", "search"]],
  ["处理", ["handle", "process"]],
  ["登录", ["login"]],
  ["注册", ["register"]],
  ["退出", ["logout"]],
  ["搜索", ["search"]],
  ["上传", ["upload"]],
  ["下载", ["download"]],
  ["导入", ["import"]],
  ["导出", ["export"]],
  ["提交", ["submit"]],
  ["取消", ["cancel"]],
  ["确认", ["confirm"]],
  ["刷新", ["refresh"]],
  ["重置", ["reset"]],
  ["详情", ["detail"]],
  ["状态", ["status"]],
  ["类型", ["type"]],
  ["名称", ["name"]],
  ["标题", ["title"]],
  ["内容", ["content"]],
  ["数量", ["count"]],
  ["总数", ["total"]],
  ["页面", ["page"]],
  ["表单", ["form"]],
  ["表格", ["table"]],
  ["文件", ["file"]],
  ["目录", ["directory"]],
  ["路径", ["path"]],
  ["地址", ["address", "url"]],
  ["链接", ["link"]],
  ["图片", ["image"]],
  ["图标", ["icon"]],
  ["参数", ["param", "parameter"]],
  ["属性", ["prop", "property"]],
  ["方法", ["method"]],
  ["函数", ["function"]],
  ["组件", ["component"]],
  ["模块", ["module"]],
  ["接口", ["api", "interface"]],
  ["请求", ["request"]],
  ["响应", ["response"]],
  ["返回", ["return"]],
  ["结果", ["result"]],
  ["错误", ["error"]],
  ["成功", ["success"]],
  ["失败", ["fail", "failure"]],
  ["校验", ["validate", "validation"]],
  ["判断", ["check", "judge"]],
  ["条件", ["condition"]],
  ["选项", ["option"]],
  ["设置", ["setting", "settings"]],
  ["当前", ["current"]],
  ["默认", ["default"]],
  ["值", ["value"]],
  ["字段", ["field"]],
  ["记录", ["record"]],
  ["版本", ["version"]],
  ["开始", ["start"]],
  ["结束", ["end"]],
  ["时间", ["time"]],
  ["日期", ["date"]],
  ["年度", ["year"]],
  ["月份", ["month"]],
  ["今天", ["today"]],
  ["昨日", ["yesterday"]],
  ["本周", ["week"]],
  ["本月", ["month"]],
  ["门诊", ["outpatient"]],
  ["住院", ["inpatient"]],
  ["就诊", ["visit"]],
  ["患者", ["patient"]],
  ["医生", ["doctor"]],
  ["科室", ["department"]],
  ["医院", ["hospital"]],
  ["费用", ["fee", "cost"]],
  ["排名", ["ranking", "rank"]],
  ["分析", ["analysis", "analyze"]],
  ["统计", ["statistics", "stat"]],
  ["趋势", ["trend"]],
  ["占比", ["ratio", "proportion"]],
  ["人数", ["count", "number"]],
  ["人次", ["visits"]],
  ["机构", ["organization", "agency"]],
]);

// 软件开发场景的高频词：这些英文词在变量命名里最常用，排序时优先
const DEV_PRIORITY = new Map([
  ["task", 1000], ["get", 990], ["query", 980], ["list", 970],
  ["user", 960], ["data", 950], ["config", 940], ["manage", 930],
  ["role", 920], ["permission", 910], ["button", 900], ["handle", 890],
  ["process", 880], ["info", 870], ["detail", 860], ["create", 850],
  ["update", 840], ["delete", 830], ["search", 820], ["select", 810],
  ["save", 800], ["load", 790], ["name", 780], ["id", 770],
  ["count", 760], ["total", 750], ["status", 740], ["type", 730],
  ["time", 720], ["date", 710], ["size", 700], ["value", 690],
  ["key", 680], ["page", 670], ["form", 660], ["table", 650],
  ["file", 640], ["add", 630], ["edit", 620], ["view", 610],
  ["permission", 605], ["config", 604], ["configuration", 603],
  ["option", 602], ["setting", 601], ["authority", 600],
  ["privilege", 599], ["access", 598], ["scope", 597],
]);

/**
 * 给一条英文释义打分，用于在词条内重新排序。
 * 目标：让简短、纯单词、开发常用词的释义排在前面。
 */
function scoreSense(sense) {
  let score = 0;
  const words = sense
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, " ")
    .split(/\s+/)
    .filter(Boolean);

  // 词越少越短，得分越高
  score -= words.length * 200;
  score -= sense.length * 2;

  // 含 "to "（动词不定式）或括号说明的释义降级
  if (/^to\b/.test(sense)) {
    score -= 300;
  }
  if (/[()]/.test(sense)) {
    score -= 200;
  }
  if (/\bCL\b/.test(sense)) {
    score -= 500;
  }

  // 命中开发高频词：完全命中则大幅加分，让 task/get/query 等排到最前
  for (const word of words) {
    if (DEV_PRIORITY.has(word)) {
      score += DEV_PRIORITY.get(word) + 5000;
    }
  }
  return score;
}

/** 对词条的英文释义列表按 scoreSense 从高到低排序 */
function rankSenses(senses) {
  return senses
    .map((sense, index) => ({ sense, index, score: scoreSense(sense) }))
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .map((item) => item.sense);
}

const TONE_MARKS = {
  a: "āáǎà",
  e: "ēéěè",
  i: "īíǐì",
  o: "ōóǒò",
  u: "ūúǔù",
  v: "ǖǘǚǜ",
};

/** 给单个带数字声调的音节加声调符号，如 "men2" -> "mén"，"lv4" -> "lǜ"，"de5" -> "de" */
function toneMark(base, tone) {
  if (tone === "5") {
    return base.replace(/u:/g, "ü").replace(/v/g, "ü");
  }
  // 原始数据用 "lu:" 或 "lv" 表示 lü
  let letters = base.replace(/u:/g, "v");
  const lower = letters.toLowerCase();
  let index = lower.indexOf("a");
  if (index === -1) {
    index = lower.indexOf("e");
  }
  if (index === -1 && lower.includes("ou")) {
    index = lower.indexOf("o");
  }
  if (index === -1) {
    index = Math.max(
      lower.lastIndexOf("i"),
      lower.lastIndexOf("o"),
      lower.lastIndexOf("u"),
      lower.lastIndexOf("v")
    );
  }
  if (index === -1) {
    return letters.replace(/v/g, "ü");
  }
  const vowel = lower[index];
  const marked = TONE_MARKS[vowel][Number(tone) - 1];
  return letters.slice(0, index) + marked + letters.slice(index + 1).replace(/v/g, "ü");
}

/** 将数字声调拼音转为声调符号拼音，如 "men2 zhen3" -> "mén zhěn" */
function toToneMarks(pinyin) {
  return pinyin
    .replace(SYLLABLE_RE, (_, base, tone) => toneMark(base, tone))
    .replace(/v/g, "ü");
}

/** 清理单条英文释义：去掉交叉引用的拼音，"繁|简" 只保留简体，异读音拼音转为声调符号 */
function cleanSense(raw) {
  return raw
    .replace(HAN_PINYIN_RE, "$1")
    .replace(HAN_PAIR_RE, "$2")
    .replace(BRACKET_RE, (_, inner) => `[${toToneMarks(inner)}]`)
    .replace(/\s+/g, " ")
    .trim();
}

function parseLine(line) {
  const match = ENTRY_RE.exec(line);
  if (!match) {
    return null;
  }
  const [, traditional, simplified, pinyin, defs] = match;
  const senses = [];
  for (const def of defs.split("/")) {
    for (const raw of def.split(";")) {
      const sense = cleanSense(raw);
      // "CL:个" 是量词标注，不是英文释义
      if (sense && !MEASURE_WORD_RE.test(sense) && !senses.includes(sense)) {
        senses.push(sense);
      }
    }
  }
  return { traditional, simplified, pinyin: toToneMarks(pinyin.trim()), senses };
}

function build(content) {
  const words = Object.create(null);
  const aliases = Object.create(null);
  let entryCount = 0;
  let skipped = 0;

  for (const line of content.split("\n")) {
    if (!line || line.startsWith("#")) {
      continue;
    }
    const entry = parseLine(line);
    if (!entry || entry.senses.length === 0) {
      skipped += 1;
      continue;
    }
    entryCount += 1;

    const existing = words[entry.simplified];
    if (existing) {
      // 合并多条词条后整体重排，确保开发友好释义在前
      const merged = existing.slice(1);
      for (const sense of entry.senses) {
        if (!merged.includes(sense)) {
          merged.push(sense);
        }
      }
      const ranked = rankSenses(merged).slice(0, MAX_SENSES);
      words[entry.simplified] = [existing[0], ...ranked];
    } else {
      words[entry.simplified] = [entry.pinyin, ...rankSenses(entry.senses).slice(0, MAX_SENSES)];
    }

    // 前端术语覆盖：命中则把指定英文插到释义最前
    const override = FRONTEND_OVERRIDES.get(entry.simplified);
    if (override) {
      const item = words[entry.simplified];
      words[entry.simplified] = [item[0], ...override, ...item.slice(1).filter((s) => !override.includes(s))];
    }

    if (entry.traditional !== entry.simplified && !aliases[entry.traditional]) {
      aliases[entry.traditional] = entry.simplified;
    }
  }

  const maxKeyLen = Object.keys(words).reduce((max, key) => Math.max(max, key.length), 0);
  const meta = {
    source: "CC-CEDICT (https://www.mdbg.net/chinese/dictionary?page=cc-cedict)",
    license: "CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/)",
    entryCount,
    skipped,
    builtAt: new Date().toISOString(),
    maxKeyLen,
  };
  return { meta, words, aliases };
}

const content = fs.readFileSync(input, "utf8");
const started = Date.now();
const dict = build(content);
const outDir = path.join(__dirname, "..", "data");
fs.mkdirSync(outDir, { recursive: true });
const outFile = path.join(outDir, "dict.json");
fs.writeFileSync(outFile, JSON.stringify(dict));

const sizeMb = (fs.statSync(outFile).size / 1024 / 1024).toFixed(2);
console.log(
  `词条 ${dict.meta.entryCount} 条，繁体别名 ${Object.keys(dict.aliases).length} 条，` +
    `跳过 ${dict.meta.skipped} 行，最长词 ${dict.meta.maxKeyLen} 字，` +
    `输出 ${sizeMb} MB，耗时 ${Date.now() - started} ms`
);
