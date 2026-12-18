// Pass Playwright locators for two equivalent components, in the same state and theme.
// Only compare explicit roles. Never store user text, field values or raw HTML.
async function read(root, selector, properties) {
  return root.evaluate(async (el, {selector, properties}) => {
    await document.fonts.ready;
    const nodes = selector === ':scope' ? [el] : [...el.querySelectorAll(selector)];
    if (!nodes.length) throw Error('未找到 '+selector);
    return nodes.map(node => {
      const css = getComputedStyle(node);
      if (!node.getClientRects().length || css.visibility === 'hidden' || css.opacity === '0')
        throw Error('目标不可见 '+selector);
      return Object.fromEntries(properties.map(key => {
        if (!css[key] || typeof css[key] !== 'string') throw Error('无效 CSS 属性 '+key);
        return [key, css[key]];
      }));
    });
  }, {selector, properties});
}

export async function measurePage(root, roles) {
  if (!roles?.length) throw Error('必须指定对照角色');
  return Promise.all(roles.map(async ({name,from,properties}) =>
    ({name,from,properties,expected:await read(root,from,properties)})));
}

export async function comparePage(reference, candidate, roles) {
  if (!roles?.length) throw Error('必须指定对照角色');
  const errors = [];
  for (const {name, from, to=from, properties, expected} of roles) {
    if (!name || !from || !properties?.length) throw Error('对照项缺少角色、选择器或属性');
    const [baseline, actual] = await Promise.all([reference ? read(reference,from,properties) : expected, read(candidate,to,properties)]);
    if (!baseline?.length) throw Error(name+' 缺少冻结基准');
    if (baseline.length !== actual.length) errors.push(name+' 数量 '+actual.length+' / '+baseline.length);
    for (let i=0;i<Math.min(baseline.length, actual.length);i++) {
      for (const key of properties) {
        if (actual[i][key] !== baseline[i][key])
          errors.push(name+'['+i+'].'+key+' 实际 '+actual[i][key]+'，预期 '+baseline[i][key]);
      }
    }
  }
  if (errors.length) throw Error(errors.join('\n'));
  return roles.length;
}
