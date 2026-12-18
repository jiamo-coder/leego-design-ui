// Pass the mounted header to this function in a browser or Playwright locator.evaluate.
export function checkThirdPane(el,mode='date'){
  const errors=[];
  const rect=e=>e.getBoundingClientRect();
  const near=(a,b,k)=>{if(Math.abs(a-b)>1)errors.push(k+' '+a+' / '+b)};
  const must=(ok,k)=>{if(!ok)errors.push(k)};
  const dialog=el.closest('.gt-pane')?.querySelector('dialog[open]');
  if(dialog){
    must(!dialog.querySelector('select,input[type=date],input[type=datetime-local]'),'筛选禁止使用系统下拉或日历');
    must(dialog.querySelector('.gt-scope [role=combobox]'),'缺少自有范围选择器');
    const custom=dialog.querySelector('.gt-quick button:last-child');
    must(dialog.querySelectorAll('.gt-scope [role=combobox]').length===2&&dialog.querySelector('.gt-brands'),'缺少查询、品牌或门店');
    if(custom?.getAttribute('aria-pressed')==='true')must(dialog.querySelectorAll('.gt-days button').length>=28&&dialog.querySelectorAll('.gt-ends button').length===2,'缺少双端点月历');
    else must(!dialog.querySelector('.gt-calendar'),'快捷模式不应展开月历');
    const apply=dialog.querySelector('.gt-actions button:last-child');
    must(apply&&getComputedStyle(apply).color==='rgb(255, 255, 255)','应用筛选须使用白字');
  }
  must(el.matches('[data-gt-header=v63]'),'缺少 V63 标记');
  const h=el.querySelector(':scope > header'),row=el.querySelector(':scope > .gt-period');
  if(!h||!h.querySelector('b')||!h.querySelector('small'))throw Error('缺少标题或副标题');
  must(el.children.length===(mode==='info'?1:2),'禁止附加工具行');
  must(getComputedStyle(el).borderBottomWidth==='1px','需要单条底部分隔线');
  const title=getComputedStyle(h.querySelector('b')),summary=getComputedStyle(h.querySelector('small'));
  must(title.fontSize==='14px'&&title.fontWeight==='500'&&summary.fontSize==='12px','标题字号或字重');
  const expand=h.querySelector('button');
  if(innerWidth>760){must(!!expand,'缺少放大键');if(expand)near(rect(expand).width,40,'放大键宽')}
  near(rect(h).height,60,'标题高度');
  near(rect(h).top,rect(el).top,'标题起点');
  near(parseFloat(getComputedStyle(h).paddingLeft),14,'标题边距');
  must(!el.querySelector('[role=tablist],.gt-tabs'),'顶部混入其他 Tab');
  if(mode!=='info'){
    if(!row)throw Error('缺少日期行');
    const rail=row.querySelector('[role=group]'),filter=row.querySelector('button[aria-haspopup=dialog]');
    if(!rail||!filter)throw Error('缺少日期轨或筛选');
    near(rect(row).top,rect(h).bottom,'日期行起点');
    near(rect(el).height,109,'固定区高度');
    must(parseFloat(getComputedStyle(rail).borderRadius)>=18,'轨道应为圆胶囊');
    must(getComputedStyle(rail).paddingLeft==='3px','轨道内距');
    near(rect(rail).height,36,'轨道高');
    near(rect(rail).left-rect(el).left,16,'轨道左边距');
    near(rect(filter).left-rect(rail).right,8,'筛选间距');
    near(rect(filter).width,38,'筛选宽');
    near(rect(el).right-rect(filter).right,16,'筛选右边距');
    const buttons=Array.from(rail.querySelectorAll('button'));
    const labels=buttons.slice(1,-1).map(b=>b.textContent.trim()).join('/');
    must(labels===(mode==='history'?'昨日/本周/本月/近30天':'今日/昨日/本周/本月/近30天'),'日期顺序');
    for(const arrow of [buttons[0],buttons.at(-1)]){
      near(rect(arrow).width,28,'箭头宽');near(rect(arrow).height,30,'箭头高');
    }
    const selected=rail.querySelectorAll('[aria-pressed=true]');
    must(selected.length<=1,'重复选中');
    if(mode==='date'||mode==='history')must(selected.length===1,'预设未选中');
    if(mode==='snapshot')must(buttons.every(b=>b.disabled)&&!filter.disabled,'快照禁用规则');
    for(const item of selected){
      near(rect(item).height,27,'选项高度');
      const c=getComputedStyle(item);
      must(c.backgroundColor==='rgb(102, 67, 239)'&&c.color==='rgb(255, 255, 255)','选中配色');
    }
  }else must(!row,'资料页不可伪造日期');
  if(errors.length)throw Error(errors.join('，'));
  return mode+' OK';
}
