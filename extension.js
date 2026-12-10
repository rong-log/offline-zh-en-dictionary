const vscode = require("vscode");
const path = require("path");
const { loadDictionary, HAN_RE } = require("./src/dictionary");
const { buildCandidates } = require("./src/naming");

const CMD_REPLACE = "offlineZhEn.replaceWithEnglish";
const CMD_CAMEL = "offlineZhEn.replaceWithCamelCase";
const MAX_SUGGESTIONS = 40;

let dictionaryPromise = null;

/** 词典只加载一次，之后复用；失败时允许重试 */
function getDictionary() {
  if (!dictionaryPromise) {
    dictionaryPromise = loadDictionary(path.join(__dirname, "data")).catch((err) => {
      dictionaryPromise = null;
      throw err;
    });
  }
  return dictionaryPromise;
}

function hasHan(text) {
  for (const ch of text) {
    if (HAN_RE.test(ch)) {
      return true;
    }
  }
  return false;
}

function truncate(text, max) {
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}

/**
 * 解析选区并生成候选英文命名；选区无效或无翻译时返回 null
 */
async function resolveCandidates() {
  const editor = vscode.window.activeTextEditor;
  if (!editor) {
    return null;
  }
  const selection = editor.selection;
  if (selection.isEmpty) {
    await vscode.window.showWarningMessage("中→英：请先选中要翻译的中文");
    return null;
  }
  const text = editor.document.getText(selection);
  if (!hasHan(text)) {
    await vscode.window.showWarningMessage("中→英：选中的内容不含中文");
    return null;
  }

  let dict;
  try {
    dict = await getDictionary();
  } catch (err) {
    await vscode.window.showErrorMessage(`离线词典加载失败：${err && err.message ? err.message : err}`);
    return null;
  }

  const candidates = buildCandidates(dict.translate(text));
  if (!candidates.length) {
    await vscode.window.showWarningMessage(`中→英：未找到「${text}」的英文翻译`);
    return null;
  }
  return { editor, selection, text, candidates };
}

/**
 * 选中中文 -> 弹出候选英文命名 -> 替换选区
 */
async function replaceWithEnglish() {
  const resolved = await resolveCandidates();
  if (!resolved) {
    return;
  }
  const { editor, selection, text, candidates } = resolved;
  // 只保留小驼峰候选，多个释义/组合供用户选择
  const camelCandidates = candidates.filter((c) => c.style === "camelCase");
  const picked = await vscode.window.showQuickPick(
    camelCandidates.slice(0, MAX_SUGGESTIONS).map((c) => ({
      label: c.value,
      description: c.sense === c.value ? "" : c.sense,
      value: c.value,
    })),
    {
      title: `替换「${truncate(text, 30)}」为小驼峰`,
      placeHolder: "选择英文命名",
      matchOnDescription: true,
    }
  );
  if (picked) {
    await editor.edit((builder) => builder.replace(selection, picked.value));
  }
}

/**
 * 选中中文 -> 直接用第一条小驼峰候选替换（不弹窗）
 */
async function replaceWithCamelCase() {
  const resolved = await resolveCandidates();
  if (!resolved) {
    return;
  }
  const { editor, selection, candidates } = resolved;
  const camel = candidates.find((c) => c.style === "camelCase");
  if (!camel) {
    await vscode.window.showWarningMessage("中→英：未找到可用的英文命名");
    return;
  }
  await editor.edit((builder) => builder.replace(selection, camel.value));
}

function activate(context) {
  context.subscriptions.push(
    vscode.commands.registerCommand(CMD_REPLACE, replaceWithEnglish),
    vscode.commands.registerCommand(CMD_CAMEL, replaceWithCamelCase)
  );
  // 启动后在后台加载词典，首次使用无需等待
  getDictionary().catch(() => {});
}

function deactivate() {}

module.exports = { activate, deactivate };
