# 前端语义化命名词典

> 目标：减少取名纠结，统一团队命名风格，提升代码可读性与可维护性。

本文件是插件覆盖表 `scripts/frontend-overrides.js` 的命名规范依据。修改覆盖表时，遵循以下规范。

## 目录

1. 命名原则
2. 命名公式
3. 页面与布局
4. 常见 UI 组件
5. 状态词
6. 布尔命名
7. 动作 / 函数动词
8. 事件 Props
9. 数据与 API 字段
10. 样式 / CSS 词
11. 目录与模块词
12. 常用前后缀
13. 推荐项目词典
14. 命名示例
15. 自查清单

**扩展篇（合并自《语义化命名词典 · 结构语义版》）**

16. 核心原则补充
17. 大小写规则汇总
18. BEM 规范
19. 禁止清单（反模式）
20. HTML 原生语义标签词典
21. 页面区块 / 布局语义名词
22. 状态修饰词
23. 文件与目录语义命名
24. 表单 / 业务字段常用词
25. 补充规范备注

---

## 1. 命名原则

- 同一概念只用一个词，避免同义词混用。
- 变量使用 `camelCase`。
- 组件、类型、接口使用 `PascalCase`。
- CSS 类名、文件名推荐 `kebab-case`。
- 常量使用 `UPPER_SNAKE_CASE`。
- 布尔值使用 `is / has / can / should / allow / enable / show` 等前缀。
- 事件函数使用 `handle + 事件`。
- 事件 Props 使用 `on + 事件`。
- 请求函数使用 `fetch / load / get + 对象`。
- Hook 使用 `use + 能力`。
- 命名表达"是什么 / 做什么 / 是否"，不要表达实现细节。

## 2. 命名公式

| 场景 | 公式 | 示例 |
|---|---|---|
| 组件 | 领域 + 对象 | `UserCard`、`OrderDetail`、`PaymentForm` |
| 状态 | `is/has/can/should + 形容词/能力` | `isLoading`、`hasPermission`、`canSubmit` |
| 事件函数 | `handle + 事件` | `handleSubmit`、`handlePageChange` |
| 事件 Props | `on + 事件` | `onSubmit`、`onPageChange` |
| 请求函数 | `fetch/load/get + 对象` | `fetchUserList`、`loadMore` |
| Hook | `use + 能力` | `usePagination`、`useUserList` |
| 数据状态 | `对象 + State/Status/Error` | `userListLoading`、`orderDetailError` |

## 3. 页面与布局

`Page` `View` `Screen` `Layout` `Container` `Wrapper` `Section` `Panel` `Card` `Header` `Footer` `Sidebar` `Navbar` `Breadcrumb` `Main` `Content` `Aside` `Toolbar` `Actions` `Meta` `Body` `Inner` `Outer`

## 4. 常见 UI 组件

### 基础组件

`Button` `IconButton` `Link` `Input` `Textarea` `Select` `Option` `Checkbox` `Radio` `Switch` `Slider` `DatePicker` `TimePicker` `Upload` `Search` `Filter`

### 表单

`Form` `FormItem` `Field` `Label` `ErrorText` `HelperText`

### 反馈与弹层

`Modal` `Dialog` `Drawer` `Popover` `Tooltip` `Dropdown` `Menu` `Toast` `Notification` `Message` `Alert` `Result`

### 数据展示

`Table` `List` `Grid` `Tree` `Pagination` `Steps` `Step` `Progress` `Timeline` `Tag` `Badge` `Avatar` `Image` `Carousel`

### 状态组件

`Skeleton` `Spinner` `Empty`

建议项目内统一：

- 弹窗使用 `Modal` 或 `Dialog`，二选一。
- 列表使用 `List`。
- 详情使用 `Detail`。
- 分页使用 `Pagination`。

## 5. 状态词

`idle` `loading` `pending` `ready` `success` `error` `warning` `info` `empty` `disabled` `active` `selected` `checked` `expanded` `collapsed` `visible` `hidden` `open` `closed` `hovered` `focused` `editing` `dirty` `valid` `invalid` `required` `readonly` `draggable` `resizable` `refreshing` `retrying` `submitting` `saving` `deleting` `uploading` `downloading` `syncing` `cached` `stale`

## 6. 布尔命名

推荐前缀：`is` `has` `can` `should` `allow` `enable` `show`

### is

`isLoading` `isOpen` `isVisible` `isActive` `isSelected` `isChecked` `isDisabled` `isRequired` `isReadonly` `isEditable` `isDirty` `isValid` `isInvalid` `isMobile` `isDesktop` `isLoggedIn` `isFirst` `isLast`

### has

`hasError` `hasMore` `hasNext` `hasPrev` `hasPermission`

### can

`canSubmit` `canEdit` `canDelete` `canExport`

### should / allow / enable / show

`shouldRender` `shouldShow` `allowMultiple` `enableCache` `showHeader` `showFooter`

避免 `isShow`，推荐使用 `isVisible` 或 `showHeader`。

## 7. 动作 / 函数动词

`init` `mount` `unmount` `render` `rerender` `refresh` `reload` `fetch` `load` `get` `set` `update` `create` `add` `remove` `delete` `edit` `save` `submit` `reset` `clear` `cancel` `confirm` `close` `open` `toggle` `show` `hide` `select` `deselect` `expand` `collapse` `search` `filter` `sort` `validate` `format` `parse` `serialize` `deserialize` `merge` `clone` `debounce` `throttle` `handle` `trigger` `emit` `dispatch` `subscribe` `unsubscribe` `register` `unregister` `redirect` `navigate` `goBack` `goForward` `scrollTo` `focus` `blur` `copy` `paste` `download` `upload` `preview` `print` `export` `import` `sync` `cache` `clearCache` `track` `log` `report` `measure`

## 8. 事件 Props

`onClick` `onChange` `onInput` `onSubmit` `onFocus` `onBlur` `onMouseEnter` `onMouseLeave` `onScroll` `onResize` `onKeyDown` `onKeyUp` `onDragStart` `onDrop` `onLoad` `onError` `onOpen` `onClose` `onConfirm` `onCancel` `onSelect` `onSearch` `onFilter` `onSort` `onPageChange` `onPageSizeChange` `onRefresh` `onRetry` `onSuccess` `onFail`

## 9. 数据与 API 字段

`request` `response` `payload` `params` `query` `filters` `sorter` `pagination` `page` `pageSize` `offset` `limit` `cursor` `total` `list` `items` `records` `rows` `columns` `fields` `values` `data` `detail` `info` `meta` `config` `options` `defaultValue` `initialValue` `currentValue` `selectedValue` `formData` `result` `error` `message` `status` `code` `id` `key` `index`

常用审计字段：

`createdAt` `updatedAt` `deletedAt` `createdBy` `updatedBy` `userId` `userName` `avatarUrl`

## 10. 样式 / CSS 词

`theme` `variant` `tone` `intent` `appearance` `size` `color` `background` `border` `shadow` `radius` `spacing` `margin` `padding` `gap` `width` `height` `font` `text` `align` `position` `zIndex` `opacity` `overflow` `display` `flex` `grid` `transition` `animation` `transform` `hover` `focus` `active` `disabled` `dark` `light`

CSS 推荐 BEM：

```css
.user-card__avatar--large {}
.order-list__item--active {}
```

## 11. 目录与模块词

`components` `pages` / `views` `layouts` `hooks` / `composables` `services` / `api` `store` `router` `utils` `helpers` `constants` `types` `config` `assets` `styles` `directives` `plugins`

## 12. 常用前后缀

### 前缀

`current` `selected` `active` `default` `initial` `min` `max` `total` `is` `has` `can` `should` `on` `handle` `fetch` `load` `get` `set` `update` `create` `add` `remove` `delete` `toggle` `validate` `format` `parse` `render`

### 后缀

`List` `Item` `Detail` `Info` `Meta` `Config` `Options` `Params` `Query` `Payload` `Response` `Result` `State` `Status` `Error` `Message` `Key` `Id` `Index` `Size` `Count` `Total` `Page` `PageSize` `Offset` `Limit` `Cursor` `At` `By` `Url` `Path` `Name` `Type` `Kind` `Mode` `Variant` `Tone` `Level` `Priority` `Source` `Target` `From` `To` `Start` `End` `Date` `Time` `Duration`

## 13. 推荐项目词典

统一以下词，避免混用：

`Modal / Dialog` 二选一、`List`、`Item`、`Detail`、`Pagination`、`Search`、`Filter`、`Sort`、`Action`、`More`、`Settings`、`Config`、`Params`、`Query`、`Result`、`Response`、`Request`、`Empty`、`Loading`、`Error`

## 14. 命名示例

```ts
const userListLoading = true
const userListError = null
const orderDetail = {}
const paymentFormValid = true

const currentPage = 1
const pageSize = 20
const selectedRowKeys = []
const hasNextPage = false

function handleSubmit() {}
function handlePageChange() {}
function fetchUserList() {}
function usePagination() {}

const canSubmit = true
const emptyText = '暂无数据'
```

组件示例：

```tsx
<UserCard />
<OrderDetail />
<PaymentForm />
<UserList />
<PageContainer />
<MainLayout />
```

事件示例：

```tsx
<Button onClick={handleSubmit} />
<Pagination onChange={handlePageChange} />
<Modal onConfirm={handleConfirm} onCancel={handleCancel} />
```

## 15. 自查清单

- [ ] 同一概念是否只使用了一个词？
- [ ] 布尔值是否使用 `is / has / can / should` 等前缀？
- [ ] 事件函数是否使用 `handleXxx`？
- [ ] 事件 Props 是否使用 `onXxx`？
- [ ] 请求函数是否使用 `fetch / load / get` 动词？
- [ ] Hook 是否使用 `useXxx`？
- [ ] 列表相关状态是否统一为 `xxxLoading / xxxError / xxxList`？
- [ ] 弹窗是否统一为 `Modal` 或 `Dialog`？
- [ ] CSS 类名是否统一风格，如 BEM 或 kebab-case？
- [ ] 是否避免 `data1`、`temp`、`obj`、`flag`、`item1` 等无意义命名？

---

# 扩展篇 · 语义化命名词典（结构语义版）

> 本篇合并自另一份《前端语义化命名词典》，侧重 HTML 结构语义、CSS BEM、布局与业务字段。与上文基础篇并列，共同作为覆盖表的命名依据。

## 16. 核心原则补充

- 描述用途/含义，不要描述样式、颜色、位置。
- 优先语义，避免 `red` / `left` / `big-box` 这类表现型命名。
- 统一团队约定，兼顾可读性、可维护性、无障碍、SEO。
- 语义化优先：HTML 标签本身先语义，class 是补充；不要全用 `div` + class 模拟一切结构。
- 无障碍：语义命名配合 `aria-*` 属性；语义命名不等于无障碍，但能降低维护成本。
- 组件库共存：使用 Element Plus、Ant Design 时，业务自定义 class 加业务前缀，避免与框架类名冲突。

## 17. 大小写规则汇总

| 格式 | 适用场景 | 示例 |
|---|---|---|
| `kebab-case` | html class、id、静态资源名、目录名、原生标签属性、CSS 变量 | `user-card`、`page-header`、`banner-bg.png` |
| `camelCase` | JS 变量、函数、普通方法、props、ref、状态 | `userList`、`getUserInfo`、`isLoading` |
| `PascalCase` | 组件名、class、TypeScript 类型、接口、枚举 | `UserCard`、`OrderForm`、`UserInfo` |
| `UPPER_SNAKE_CASE` | 常量、环境固定值 | `BASE_API`、`MAX_PAGE_SIZE` |
| `snake_case` | 后端接口字段、部分数据库映射（前端少用） | `user_id` |

## 18. BEM 规范

CSS Class 语义化主流方案：

- `block`：独立模块/组件，不依赖其他元素 → `.card`
- `block__element`：属于 block 的内部子元素，双下划线 → `.card__title`
- `block--modifier`：变体、状态，双短横线 → `.card--disabled`、`.card--featured`

不推荐：多层嵌套 `block__a__b`；尽量一层 element。多团队统一选 BEM / SUIT / SMACSS 之一，不要混用。

## 19. 禁止清单（反模式）

- ❌ 表现类：`red-text`、`float-left`、`big-div`、`margin-20`
- ❌ 模糊缩写：`dw`、`info2`、`box1`
- ❌ 中文拼音、无意义随机命名
- ❌ 强耦合页面位置：`top-div`、`right-panel`（布局会改）
- ❌ 盲目缩写；只有项目内公认缩写才允许（如 `cfg = config` 需谨慎）

## 20. HTML 原生语义标签词典

| 标签 | 语义含义 | 适用场景 |
|---|---|---|
| `<header>` | 头部区域 | 页面头部、模块头部、卡片头部 |
| `<nav>` | 导航 | 主导航、侧边导航、面包屑 |
| `<main>` | 页面主体唯一内容 | 页面核心业务区域，一个页面只一次 |
| `<aside>` | 侧边、附属内容 | 侧边栏、辅助信息、相关推荐 |
| `<section>` | 内容区块 | 主题分组内容，需要标题 |
| `<article>` | 独立可分发内容 | 帖子、新闻、卡片、商品条目 |
| `<footer>` | 底部 | 页脚、模块底部 |
| `<h1>~<h6>` | 标题层级 | 严格层级，不要用来调字号 |
| `<p>` | 段落文本 | 正文段落 |
| `<ul>` | 无序列表 | 菜单、选项列表、条目（顺序无关） |
| `<ol>` | 有序列表 | 步骤、排行、有序流程 |
| `<dl><dt><dd>` | 描述列表 | 键值说明、术语解释 |
| `<strong>` | 重要强调 | 语义重要，不是单纯加粗 |
| `<em>` | 语气强调 | 着重、需要重读 |
| `<blockquote>` | 引用块 | 大段引文 |
| `<cite>` | 引用来源 | 文献、出处 |
| `<mark>` | 标记高亮 | 关键词标记（语义标记，非样式） |
| `<time>` | 时间日期 | 时间展示，便于机器识别 |
| `<figure>` + `<figcaption>` | 图文组 | 图片+图注、图表+说明 |
| `<address>` | 联系信息 | 作者、机构联系地址 |
| `<button>` | 可交互按钮 | 点击动作；不要用 div 模拟按钮 |
| `<input>`/`<select>`/`<textarea>` | 表单控件 | 表单输入，搭配 label |
| `<label>` | 表单标签 | 和输入框绑定，无障碍必备 |

## 21. 页面区块 / 布局语义名词

**页面全局**：`page`（页面根容器）、`page-header`、`page-main`、`page-footer`、`container`（内容容器，居中/最大宽度约束）、`wrapper`（外层包裹容器，不承载业务）、`layout`（布局壳，如 `layout-side`、`layout-admin`）

**导航类**：`navbar`（主导航栏）、`nav-item`、`nav-group`、`breadcrumb`（面包屑）、`sidebar`、`menu`、`menu-item`、`menu-sub`、`pagination`、`tabs`、`tab-item`

**通用模块容器**：`card`（最常用）、`panel`（偏后台/弹窗面板）、`modal`（弹窗/对话框）、`drawer`（抽屉）、`popover`（气泡浮层）、`tooltip`（文字提示）、`alert`（提示警告条）、`notice`（通知消息）、`message`（轻提示）、`badge`（徽标/角标）、`tag`（标签）、`avatar`（头像）、`banner`（横幅/轮播头图）、`carousel` / `slider`（轮播）、`preview`（预览容器）

**功能栏**：`toolbar`（工具栏）、`action-bar`（操作栏）、`filter-bar`（筛选栏）、`search-bar`（搜索栏）

**表单与数据展示**：`form`、`form-field`、`form-group`、`table`（含 `table-head`、`table-body`、`table-row`、`table-cell`）、`list` / `list-item`、`grid`、`step`（步骤条）、`timeline`、`progress`、`loading`、`empty`、`error`、`result`

## 22. 状态修饰词

**布尔/状态**（`is-` / `has-` 前缀，class 常用）：

`is-active`（激活/选中）、`is-checked`（勾选）、`is-disabled`（禁用）、`is-loading`（加载中）、`is-hidden`（语义隐藏）、`is-expanded`（展开）、`is-collapsed`（收起）、`is-selected`、`is-error`、`is-success`、`is-warning`、`is-info`、`is-readonly`、`is-required`、`is-editable`、`has-border`、`has-shadow`

**尺寸变体**（modifier）：`--xs`、`--sm`、`--md`、`--lg`、`--xl`、`--compact`（紧凑）、`--wide`（加宽）

**风格/类型变体**：`--primary`（主色/主要）、`--secondary`（次要）、`--success`、`--danger`（危险/删除/错误）、`--warning`、`--info`、`--plain`（朴素/无背景）、`--outline`（描边/线框）、`--featured`（推荐/重点）

## 23. 文件与目录语义命名

**目录**（kebab-case 小写短横）：`assets`（静态资源）、`components`（公共基础组件）、`views` / `pages`（页面视图）、`hooks`（组合式钩子）、`utils`（工具函数）、`api`（接口请求）、`stores`（状态管理 pinia/vuex）、`router`、`styles`（全局样式/变量）、`constants`（常量字典）、`types`（TS 类型定义）、`plugins`、`directives`（自定义指令）、`mixins`（混入，老项目）、`services`（业务服务层）

**文件**：页面组件 `UserList.vue`（PascalCase）；工具/普通脚本 `date-format.ts`（kebab-case）；图片资源 `user-avatar-default.png`

## 24. 表单 / 业务字段常用词

`id`（唯一标识）、`uuid`（全局唯一 id）、`name`、`title`、`desc` / `description`、`remark`（备注）、`status`、`type`、`code`（编码/字典码）、`value`、`label`（展示文本）、`sort` / `sortNo`（排序号）、`creator`（创建人）、`createTime`、`updater`（更新人）、`updateTime`、`deleted`（删除标记/软删）、`parentId`（父级 id）、`children`（子节点）、`avatar`、`phone` / `mobile`、`email`、`address`

## 25. 补充规范备注

1. **语义化优先**：HTML 标签本身先语义，class 是补充。
2. **多团队统一**：BEM / SUIT / SMACSS 任选一套，不要混用。
3. **命名长度**：清晰优先，不盲目缩写；仅项目内公认缩写才允许。
4. **无障碍**：语义命名配合 `aria-*`，降低维护成本。
5. **组件库共存**：业务自定义 class 加业务前缀，避免与框架类名冲突。
