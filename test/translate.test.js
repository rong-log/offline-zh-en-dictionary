const test = require("node:test");
const assert = require("node:assert/strict");
const { Dictionary } = require("../src/dictionary");
const { buildCandidates, senseToWords, joinWords, shortenWords } = require("../src/naming");

function createDict(words, aliases = {}) {
  const maxKeyLen = Math.max(...Object.keys(words).map((k) => k.length));
  return new Dictionary({ meta: { maxKeyLen }, words, aliases });
}

const dict = createDict({
  门诊: ["mén zhěn", "outpatient service"],
  就诊: ["jiù zhěn", "to see a doctor", "to seek medical advice"],
  分析: ["fēn xī", "to analyze", "analysis"],
  费用: ["fèi yòng", "cost", "expense"],
  医疗: ["yī liáo", "medical treatment"],
  医疗费: ["yī liáo fèi", "medical expenses"],
  用: ["yòng", "to use"],
  的: ["de", "of"],
  门诊就诊分析: ["mén zhěn jiù zhěn fēn xī", "outpatient analysis"],
});

test("lookup 返回拼音和释义", () => {
  assert.deepEqual(dict.lookup("门诊"), { word: "门诊", pinyin: "mén zhěn", senses: ["outpatient service"] });
});

test("lookup 支持繁体别名", () => {
  const d = createDict({ 门诊: ["mén zhěn", "outpatient service"] }, { 門診: "门诊" });
  assert.equal(d.lookup("門診").word, "门诊");
  assert.equal(d.lookup("不存在"), null);
});

test("translate 优先匹配完整词条", () => {
  const tokens = dict.translate("门诊就诊分析");
  assert.deepEqual(
    tokens.map((t) => t.text),
    ["门诊就诊分析"]
  );
});

test("translate 对无完整词条的文本做最长匹配分词", () => {
  const tokens = dict.translate("就诊费用");
  assert.deepEqual(
    tokens.map((t) => [t.text, t.kind]),
    [
      ["就诊", "word"],
      ["费用", "word"],
    ]
  );
});

test("translate 保留非汉字片段，逐字处理未收录汉字", () => {
  const tokens = dict.translate("门诊top5袃");
  assert.deepEqual(
    tokens.map((t) => [t.text, t.kind]),
    [
      ["门诊", "word"],
      ["top5", "other"],
      ["袃", "unknown"],
    ]
  );
});

test("translate 合并相邻的未收录汉字", () => {
  const tokens = dict.translate("门诊袃袃就诊");
  assert.deepEqual(
    tokens.map((t) => [t.text, t.kind]),
    [
      ["门诊", "word"],
      ["袃袃", "unknown"],
      ["就诊", "word"],
    ]
  );
});

test("translate 避免贪心切分留下的单字（医疗 | 费用 而不是 医疗费 | 用）", () => {
  const tokens = dict.translate("医疗费用");
  assert.deepEqual(
    tokens.map((t) => t.text),
    ["医疗", "费用"]
  );
});

test("translate 空字符串返回空数组", () => {
  assert.deepEqual(dict.translate(""), []);
});

test("senseToWords 去掉括号说明、开头的 to 和冠词", () => {
  assert.deepEqual(senseToWords("to see a doctor"), ["see", "doctor"]);
  assert.deepEqual(senseToWords("lit. one arrow (idiom)"), ["lit", "one", "arrow"]);
  assert.deepEqual(senseToWords("~'s (possessive particle)"), ["s"]);
});

test("joinWords 覆盖全部命名风格", () => {
  const words = ["outpatient", "service"];
  assert.equal(joinWords(words, "camelCase"), "outpatientService");
  assert.equal(joinWords(words, "PascalCase"), "OutpatientService");
  assert.equal(joinWords(words, "snake_case"), "outpatient_service");
  assert.equal(joinWords(words, "UPPER_SNAKE_CASE"), "OUTPATIENT_SERVICE");
  assert.equal(joinWords(words, "words"), "outpatient service");
});

test("buildCandidates 单个词条：每个释义 x 每种风格", () => {
  const candidates = buildCandidates(dict.translate("就诊"));
  assert.equal(candidates.length, 2 * 5);
  assert.equal(candidates[0].value, "seeDoctor");
  assert.equal(candidates[0].style, "camelCase");
  assert.ok(candidates.some((c) => c.value === "seek_medical_advice"));
});

test("buildCandidates 多个片段：各取第一释义拼成短语", () => {
  const candidates = buildCandidates(dict.translate("就诊费用"));
  assert.equal(candidates[0].value, "seeDoctorCost");
  assert.equal(candidates[3].value, "SEE_DOCTOR_COST");
});

test("buildCandidates 保留中文之间的英文数字", () => {
  const candidates = buildCandidates(dict.translate("门诊Top5"));
  assert.equal(candidates[0].value, "outpatientServiceTop5");
});

test("buildCandidates 没有可用释义时返回空数组", () => {
  assert.deepEqual(buildCandidates([{ kind: "unknown", text: "𠀀" }]), []);
});

test("senseToWords 保留标识符形式的释义（内部驼峰不被拆散）", () => {
  assert.deepEqual(senseToWords("handleDelete"), ["handleDelete"]);
  assert.deepEqual(senseToWords("hasFinished"), ["hasFinished"]);
  assert.deepEqual(senseToWords("to work"), ["work"]);
});

test("joinWords 对标识符原子词保留内部驼峰，snake 风格正确转换", () => {
  assert.equal(joinWords(["handleDelete"], "camelCase"), "handleDelete");
  assert.equal(joinWords(["handleDelete"], "PascalCase"), "handleDelete");
  assert.equal(joinWords(["handleDelete"], "snake_case"), "handle_delete");
  assert.equal(joinWords(["handleDelete"], "UPPER_SNAKE_CASE"), "HANDLE_DELETE");
  assert.equal(joinWords(["get", "task", "list"], "camelCase"), "getTaskList");
});

test("buildCandidates 覆盖组合短语：删除操作 -> handleDelete，是否完成 -> hasFinished", () => {
  const d = createDict({
    删除操作: ["", "handleDelete", "deleteAction"],
    是否完成: ["", "hasFinished", "isFinished", "isComplete"],
  });
  const del = buildCandidates(d.translate("删除操作"));
  assert.equal(del.find((c) => c.style === "camelCase").value, "handleDelete");
  const done = buildCandidates(d.translate("是否完成"));
  assert.equal(done.find((c) => c.style === "camelCase").value, "hasFinished");
});

test("buildCandidates 多独立词短语：对每个词的候选释义做组合", () => {
  const d = createDict({
    删除: ["", "delete", "remove"],
    用户: ["", "user"],
  });
  const candidates = buildCandidates(d.translate("删除用户"));
  const camelValues = candidates.filter((c) => c.style === "camelCase").map((c) => c.value);
  assert.deepEqual(camelValues, ["deleteUser", "removeUser"]);
});

test("shortenWords 用标准短词替换长词，原子标识符不变", () => {
  assert.deepEqual(shortenWords(["notification", "information", "param"]), ["notice", "info", "param"]);
  assert.deepEqual(shortenWords(["handleDelete", "hasFinished"]), ["handleDelete", "hasFinished"]);
});

test("buildCandidates 短词版优先，完整版作为补充候选", () => {
  const d = createDict({
    通知: ["", "notification"],
  });
  const candidates = buildCandidates(d.translate("通知"));
  const camelValues = candidates.filter((c) => c.style === "camelCase").map((c) => c.value);
  assert.deepEqual(camelValues, ["notice", "notification"]);
});

test('buildCandidates 多词组合时省略泛词"库"，短版优先完整版保留', () => {
  const d = createDict({
    履职: ["", "duty"],
    人员: ["", "personnel"],
    库: ["", "repository"],
    导出: ["", "export"],
  });
  const candidates = buildCandidates(d.translate("履职人员库导出"));
  const camelValues = candidates.filter((c) => c.style === "camelCase").map((c) => c.value);
  assert.equal(camelValues[0], "dutyPersonnelExport");
  assert.ok(camelValues.includes("dutyPersonnelRepositoryExport"));
});

test("buildCandidates 业务词通关 -> pass", () => {
  const d = createDict({
    通关: ["", "pass"],
    人员: ["", "personnel"],
    库: ["", "repository"],
    导出: ["", "export"],
  });
  const candidates = buildCandidates(d.translate("通关人员库导出"));
  const camelValues = candidates.filter((c) => c.style === "camelCase").map((c) => c.value);
  assert.equal(camelValues[0], "passPersonnelExport");
});

test("buildCandidates 合并词典新词条：描述/表头/表单结构/子节点", () => {
  const d = createDict({
    描述: ["", "desc", "description"],
    表头: ["", "tableHead"],
    表单结构: ["", "formSchema"],
    子节点: ["", "children"],
  });
  assert.equal(buildCandidates(d.translate("描述")).find((c) => c.style === "camelCase").value, "desc");
  assert.equal(buildCandidates(d.translate("表头")).find((c) => c.style === "camelCase").value, "tableHead");
  assert.equal(buildCandidates(d.translate("表单结构")).find((c) => c.style === "camelCase").value, "formSchema");
  assert.equal(buildCandidates(d.translate("子节点")).find((c) => c.style === "camelCase").value, "children");
});

test("buildCandidates 新增前端高频词：图标/枚举/事件总线/暗黑模式/虚拟列表", () => {
  const d = createDict({
    图标: ["", "icon"],
    枚举: ["", "enum"],
    事件总线: ["", "eventBus"],
    暗黑模式: ["", "darkMode"],
    虚拟列表: ["", "virtualList"],
  });
  assert.equal(buildCandidates(d.translate("图标")).find((c) => c.style === "camelCase").value, "icon");
  assert.equal(buildCandidates(d.translate("枚举")).find((c) => c.style === "camelCase").value, "enum");
  assert.equal(buildCandidates(d.translate("事件总线")).find((c) => c.style === "camelCase").value, "eventBus");
  assert.equal(buildCandidates(d.translate("暗黑模式")).find((c) => c.style === "camelCase").value, "darkMode");
  assert.equal(buildCandidates(d.translate("虚拟列表")).find((c) => c.style === "camelCase").value, "virtualList");
});

test("buildCandidates 新增布尔词：是否置顶/是否可分享", () => {
  const d = createDict({
    是否置顶: ["", "isPinned"],
    是否可分享: ["", "canShare"],
  });
  assert.equal(buildCandidates(d.translate("是否置顶")).find((c) => c.style === "camelCase").value, "isPinned");
  assert.equal(buildCandidates(d.translate("是否可分享")).find((c) => c.style === "camelCase").value, "canShare");
});

test("buildCandidates 候选按语义词数排序，短命名排最前", () => {
  const d = createDict({
    通关: ["", "clear customs", "finish"],
    人员: ["", "personnel"],
    库: ["", "repository"],
    导出: ["", "export"],
  });
  const candidates = buildCandidates(d.translate("通关人员库导出"));
  const camelValues = candidates.filter((c) => c.style === "camelCase").map((c) => c.value);
  // finishPersonnelExport（3 词）应排在 clearCustomsPersonnelExport（4 词）之前
  assert.equal(camelValues[0], "finishPersonnelExport");
  const idxShort = camelValues.indexOf("finishPersonnelExport");
  const idxLong = camelValues.indexOf("clearCustomsPersonnelExport");
  assert.ok(idxShort < idxLong);
});
