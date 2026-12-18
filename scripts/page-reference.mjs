// Read the same catalog as the case library. Listing a case does not prove compliance.
import { existsSync, readFileSync } from 'node:fs';
const bundled = new URL('../assets/template-patterns.json', import.meta.url);
const catalog = JSON.parse(readFileSync(existsSync(bundled) ? bundled : new URL('../template-patterns.json', import.meta.url), 'utf8'));
const [platform, main, support, ...extra] = process.argv.slice(2);
const base = 'https://igoodthings.qiaokiai.com/skills/leego-design-ui/site';
function fail(message) {
  console.error(message);
  process.exit(2);
}
if (!catalog.platforms.includes(platform) || extra.length)
  fail('node scripts/page-reference.mjs ' + catalog.platforms.join('|') + ' [主模板ID] [辅助模板ID]');
const options = catalog.patterns.filter(p => p.platforms.includes(platform));
function resolve(id) {
  const page = options.find(p => p.id === id);
  if (!page) fail('此平台无该模板，请先列出同平台类型或说明缺口：' + id);
  const reference = base + '/templates#' + id;
  return id === 'geetimer-third-pane'
    ? { ...page, reference, example: base + '/cases/third-pane-v63/index.html',
        baseline: 'assets/third-pane/baseline.json', component: 'assets/third-pane/ThirdPane.tsx', audit: 'scripts/check-third-pane.mjs' }
    : { ...page, reference };
}
if (support && (support === main || support === 'geetimer-third-pane'))
  fail('辅助模板不能重复主模板。第三屏须作为主框架。');
const result = main
  ? { platform, rules: 'references/design-limits.md', examples: 'assets/third-pane/review.html#'+main, comparison: 'scripts/compare-page.mjs', main: resolve(main), support: support ? resolve(support) : null,
      review: '主模板决定框架，辅助模板只补正文。对照实际页面逐项记录通过、偏差、未验证或不适用及依据。' }
  : options.map(({id,title,goal,applicability}) => ({id,title,goal,applicability}));
console.log(JSON.stringify(result, null, 2));
