// Pass the mounted header to this function in a browser or Playwright locator.evaluate.
export function checkThirdPane(el,mode='date'){
  const errors=[];
  const rect=e=>e.getBoundingClientRect();
  const near=(a,b,k)=>{if(!Number.isFinite(a)||Math.abs(a-b)>0.51)errors.push(k+' '+a+' / '+b)};
  const must=(ok,k)=>{if(!ok)errors.push(k)};
  // Keep this function self-contained for Playwright locator.evaluate.
  function style(node,label,expected){
    if(!node){errors.push('缺少'+label);return}
    const css=getComputedStyle(node);
    must(node.getClientRects().length&&css.visibility!=='hidden',label+'不可见');
    for(const [key,value] of Object.entries(expected)){
      const actual=key==='fontFamily'?css[key].split(',')[0].replace(/["']/g,'').trim():css[key];
      if(actual!==value)errors.push(label+'.'+key+' 实际 '+actual+'，预期 '+value);
    }
  }
  const dialog=el.closest('.gt-pane')?.querySelector('dialog[open]');
  if(dialog){
    must(!dialog.querySelector('select,input[type=date],input[type=datetime-local]'),'筛选禁止使用系统下拉或日历');
    must(dialog.querySelector('.gt-scope [role=combobox]'),'缺少自有范围选择器');
    const custom=dialog.querySelector('.gt-quick button:last-child');
    must(dialog.querySelectorAll('.gt-scope [role=combobox]').length===2&&dialog.querySelector('.gt-brands'),'缺少查询、品牌或门店');
    if(custom?.getAttribute('aria-pressed')==='true')must(dialog.querySelectorAll('.gt-days button').length>=28&&dialog.querySelectorAll('.gt-ends button').length===2,'缺少双端点月历');
    else must(!dialog.querySelector('.gt-calendar'),'快捷模式不应展开月历');
    const apply=dialog.querySelector('.gt-actions button:last-child');
    const narrow=dialog.clientWidth<=340;
    style(dialog.querySelector('form'),'筛选表单',{rowGap:'10px',padding:'15px'});
    for(const field of dialog.querySelectorAll('.gt-scope'))
      style(field,'筛选字段',{columnGap:narrow?'5px':'8px'});
    style(dialog.querySelector('.gt-brands'),'品牌组',{gap:narrow?'4px':'6px'});
    for(const choice of dialog.querySelectorAll('.gt-scope [role=combobox]'))
      style(choice,'下拉框',{fontFamily:'MiSans',fontSize:'13px',fontWeight:'500',minHeight:'34px',padding:'6px 10px',borderRadius:'9px'});
    style(apply,'应用筛选',{fontFamily:'MiSans',fontWeight:'600',fontSize:'12px',lineHeight:'18px',height:'28px',borderRadius:'7px',padding:'0px 12px',color:'rgb(255, 255, 255)',backgroundColor:'rgb(102, 67, 239)'});
    must(!dialog.querySelector('.gt-quick')||dialog.querySelectorAll('.gt-quick button').length===6,'快捷日期应含自定义共六项');
  }
  must(el.matches('[data-gt-header=v63]'),'缺少 V63 标记');
  const h=el.querySelector(':scope > header'),row=el.querySelector(':scope > .gt-period');
  if(!h||!h.querySelector('b')||!h.querySelector('small'))throw Error('缺少标题或副标题');
  must(el.children.length===(mode==='info'?1:2),'禁止附加工具行');
  must(getComputedStyle(el).borderBottomWidth==='1px','需要单条底部分隔线');
  const title=getComputedStyle(h.querySelector('b')),summary=getComputedStyle(h.querySelector('small'));
  must(title.fontSize==='14px'&&title.fontWeight==='500'&&summary.fontSize==='12px','标题字号或字重');
  style(h.querySelector('b'),'标题',{fontFamily:'MiSans',lineHeight:'20px'});
  style(h,'标题栏',{paddingRight:'14px'});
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
    style(filter,'筛选按钮',{height:'27px',borderRadius:'14px'});
    style(row,'日期栏',{padding:'6px 16px',columnGap:'8px'});
    near(rect(filter).width,38,'筛选宽');
    near(rect(el).right-rect(filter).right,16,'筛选右边距');
    const buttons=Array.from(rail.querySelectorAll('button'));
    for(const tab of buttons.slice(1,-1))
      style(tab,'日期选项',{fontFamily:'MiSans',fontSize:'12px',fontWeight:'500',height:'27px',padding:'0px 6px',borderRadius:'30px'});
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
