# 离线中英词典

一个完全离线的 VSCode 插件：选中中文，一键替换为英文命名（小驼峰 / 大驼峰 / 下划线等），翻译风格贴合前端工程师的变量命名习惯。

词典数据来自 [CC-CEDICT](https://www.mdbg.net/chinese/dictionary?page=cc-cedict)（约 12.5 万词条），本地加载，全程无网络请求。

## 用法

1. 在编辑器里**选中一段中文**（比如中文变量名、注释里的中文）。
2. 按快捷键：

| 快捷键 | 作用 |
| --- | --- |
| `Ctrl+Q` | 直接替换为**小驼峰**（取最常用、最短的英文），不弹窗 |
| `Ctrl+Y` | 弹出候选列表，手动选择英文释义和命名风格 |

3. 也可以右键菜单或命令面板（`Ctrl+Shift+P`）运行：
   - **中→英：替换为英文**（等同 `Ctrl+Y`）
   - **中→英：替换为小驼峰**（等同 `Ctrl+Q`）

## 示例

| 选中的中文 | 小驼峰结果 |
| --- | --- |
| 获取任务列表 | `getTaskList` |
| 获取用户列表 | `getUserList` |
| 查询权限 | `queryPermission` |
| 新增用户 | `addUser` |
| 保存配置 | `saveConfig` |
| 删除数据 | `deleteData` |
| 删除操作 | `handleDelete` |
| 是否完成 | `hasFinished` |
| 上传文件 | `uploadFile` |
| 门诊就诊分析 | `outpatientVisitAnalysis` |

按 `Ctrl+Y` 时，每个词还会给出大驼峰、下划线、下划线大写、原样短语等其他风格候选。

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
