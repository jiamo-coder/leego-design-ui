# 跨页检查

先用 scripts/page-reference.mjs 选类型。已确认的同类案例决定公共组件，辅助模板只负责其对应功能。不要把示例数据量、标题或品牌数量写成全局规则。

1. 分别打开批准的参考与待测页面，固定浏览器、视口、缩放、主题、状态和字体环境。核对 MiSans 是否实际可用。检查脚本读取 CSS 字体栈，不能证明每个字形来自 MiSans。
2. 在业务项目现有的 Playwright 测试中传入对应的根 locator。使用唯一、稳定的组件角色。不同 DOM 可分别指定 from 和 to。排除随业务数据变化的行数和文本宽度。
3. 对照失败时保留实际值和预期值。修公共组件或移除局部覆盖，重新检查已受影响入口。只有明确确认的设计变更才单独更新基准，记录来源、适用范围和差异。不要在日常打包中重录。
4. 另测交互、焦点、键盘、触控热区、文字缩放、空数据、异常和权限。测量通过仅代表列出的属性一致。

以下示例中 approved 和 actual 是已定位的等价组件，路径相对 Skill 根目录。

```js
import {comparePage, measurePage} from './scripts/compare-page.mjs'
const roles = [
  {name:'标题', from:'h2', to:'[data-page-title]', properties:['fontFamily','fontSize','lineHeight','fontWeight']},
  {name:'工具栏', from:'[role=toolbar]', properties:['padding','columnGap','rowGap']},
  {name:'主按钮', from:'button[type=submit]', properties:['height','padding','borderRadius','backgroundColor','color']}
]
await comparePage(approved, actual, roles)
// 只在确认参考时采集，独立保存，审核后供后续回归读取。
const frozen = await measurePage(approved, roles)
await comparePage(null, actual, frozen)
```

## V63

从安装了 Playwright 的项目执行 node <Skill目录>/scripts/test-page-standards.mjs。需要 Chrome 或 Playwright Chromium，可用 CHROME_PATH 指定浏览器。维护仓运行 npm run design:regression。基准位于 assets/third-pane/baseline.json，来源为 3.6.2 正式案例。1360×860 浅色、390×860 深色、340×860 浅色。已打开筛选时，以第三屏为根节点传入对应 cases[width]。不同产品改用对应角色映射。首次加载、快捷日期与自定义日期分别运行 checkThirdPane。

## 平台依据

- [Apple 字体](https://developer.apple.com/design/human-interface-guidelines/typography)与[按钮](https://developer.apple.com/design/human-interface-guidelines/buttons)用于文字层级、动态字号及点击范围。
- [Google Material 3](https://developer.android.com/develop/ui/compose/designsystems/material3)用于统一主题下的颜色、文字和形状角色。Leego 已确认的 Web 尺寸单独维护。
