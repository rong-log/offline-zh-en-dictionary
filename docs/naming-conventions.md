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
