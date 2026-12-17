# 离线中英词典

一个完全离线的 VSCode 插件：选中中文，一键替换为语义化的英文命名。内置 600+ 条前端术语覆盖表，翻译风格贴合前端工程师的变量 / 方法命名习惯（如 `删除操作` → `handleDelete`、`是否完成` → `hasFinished`）。

词典数据来自 [CC-CEDICT](https://www.mdbg.net/chinese/dictionary?page=cc-cedict)（约 12.5 万词条），本地加载，全程无网络请求。

## 用法

1. 在编辑器里**选中一段中文**（比如中文变量名、注释里的中文）。
2. 按快捷键：

| 快捷键 | 作用 |
| --- | --- |
| `Ctrl+Q` | 直接替换为**小驼峰**（取最常用、最短的英文），不弹窗 |
| `Ctrl+Y` | 弹出**小驼峰**候选列表（多个翻译可选），手动选择 |

3. 也可以右键菜单或命令面板（`Ctrl+Shift+P`）运行：
   - **中→英：替换为英文**（等同 `Ctrl+Y`）
   - **中→英：替换为小驼峰**（等同 `Ctrl+Q`）

## 示例

| 选中的中文 | 小驼峰结果 |
| --- | --- |
| 获取任务通知列表 | `getTaskNoticeList` |
| 获取任务列表 | `getTaskList` |
| 获取用户列表 | `getUserInfo` |
| 查询权限 | `queryPermission` |
| 新增用户 | `addUser` |
| 保存配置 | `saveConfig` |
| 删除数据 | `deleteData` |
| 删除操作 | `handleDelete` |
| 是否完成 | `hasFinished` |
| 查询操作 | `handleQuery` |
| 是否有下一页 | `hasNext` |
| 是否可以提交 | `canSubmit` |
| 上传文件 | `uploadFile` |
| 履职人员库导出 | `dutyPersonnelExport` |
| 门诊就诊分析 | `outpatientVisitAnalysis` |

按 `Ctrl+Y` 时，弹出的候选列表只显示**小驼峰**风格。如果一个词有多种合理翻译（如"删除用户"给出 `deleteUser` / `removeUser`，"是否完成"给出 `hasFinished` / `isFinished` / `isComplete`），会全部列出供你选择。

命名**尽可能简短**：内置标准短词表（`notification`→`notice`、`button`→`btn`、`message`→`msg`、`parameter`→`param` 等），并对所有候选按**简短程度排序**——语义词数少的排最前，因此 `Ctrl+Q` 总是取到最短的那条，`Ctrl+Y` 列表也从短到长排列，完整版仍保留在列表后面供选择。只采用业界通用、一看就懂的缩写，不生成无意义简称。

组合短语还会**省略可省泛词**（如"库"："履职人员库导出" → `dutyPersonnelExport`，完整版 `dutyPersonnelRepositoryExport` 仍在 `Ctrl+Y` 里可选）。可省略词定义在 `src/naming.js` 的 `OMITTABLE_TOKENS`，需要增减自己改这一处即可。

## 语义化命名

内置前端术语覆盖表 `scripts/frontend-overrides.js`，覆盖 600+ 词，遵循统一的命名规范（布尔用 `is/has/can` 前缀、事件函数用 `handle + 事件`、请求函数用 `fetch/load/get + 对象` 等）。完整规范见 [docs/naming-conventions.md](docs/naming-conventions.md)。

想调整某个词的翻译？改覆盖表后运行 `npm run patch-dict` 即可生效，无需重新下载词典源文件。

## 开发

```bash
# 重新构建词典（需要原始数据 cedict_ts.u8）
npm run build-dict <cedict_ts.u8 路径>

# 增量补丁：在现有词典上应用前端术语覆盖表（无需源文件）
npm run patch-dict

# 运行单元测试
npm test

# 打包
npx @vscode/vsce package
```

## 许可

插件代码 MIT；词典数据遵循 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)，来源 CC-CEDICT。
