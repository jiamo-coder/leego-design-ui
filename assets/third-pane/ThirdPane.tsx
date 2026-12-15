'use client';
import {useId,useLayoutEffect,useRef,useState,type KeyboardEvent} from 'react';
import {commonIcons,type CommonIconName} from '../icons/common-icons';
import './pane.css';

function Icon({name}:{name:CommonIconName}){
  return <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d={commonIcons[name].path}/></svg>
}
type Choices=Record<string,string>;
function Tabs({label,options,value,change}:{label:string;options:Choices;value:string;change:(key:string)=>void}){
  function move(e:KeyboardEvent<HTMLButtonElement>){
    const keys=Object.keys(options),i=keys.indexOf(value);
    const target=({Home:0,End:keys.length-1,ArrowRight:(i+1)%keys.length,ArrowLeft:(i+keys.length-1)%keys.length} as Record<string,number>)[e.key];
    if(target===undefined)return;
    e.preventDefault();change(keys[target]);
    (e.currentTarget.parentElement?.children[target] as HTMLElement)?.focus();
  }
  return <div className="gt-tabs" role="tablist" aria-label={label}>{Object.entries(options).map(([id,title])=>
    <button key={id} type="button" role="tab" aria-selected={id===value} tabIndex={id===value?0:-1} onKeyDown={move} onClick={()=>change(id)}>{title}</button>)}</div>
}
const sections={robot:'助手资料',warehouse:'供应链看板','chart-line':'经营看板'};
type Section=keyof typeof sections;
const areas:Choices={store:'门店仓库',central:'供应链仓库'};
const views:Choices={purchase:'采购',flow:'出入库',stock:'当前库存',slow:'异常动销'};
const periods:Choices={today:'今日',yesterday:'昨日',week:'本周',month:'本月',recent:'近30天'};
const dayMs=86400000;
const dateAt=(d:string,delta:number)=>new Date(Date.parse(d)+delta*dayMs).toISOString().slice(0,10);
const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Shanghai'}).format(new Date());
function preset(id:string,end=today()){
  const from=id==='month'?end.slice(0,8)+'01':dateAt(end,id==='week'?-(new Date(end).getUTCDay()+6)%7:id==='recent'?-29:id==='yesterday'?-1:0);
  return {id,from,to:id==='yesterday'?from:end};
}
type Range=ReturnType<typeof preset>;
function adjacent(current:Range,n:number){
  const {id,from,to}=current;
  const length=id==='week'?7:id==='recent'?30:(Date.parse(to)-Date.parse(from))/dayMs+1;
  const date=new Date(from);
  const month=(step:number)=>new Date(Date.UTC(date.getUTCFullYear(),date.getUTCMonth()+step,1)).toISOString().slice(0,10);
  const start=id==='month'?month(n):dateAt(from,n*length);
  const end=id==='month'?dateAt(month(n+1),-1):dateAt(start,length-1);
  return {id,from:start,to:(id==='week'||id==='month')&&start<=today()&&end>today()?today():end};
}
const goods=['冷藏鲜奶','黄油','低筋面粉','抹茶粉','淡奶油','咖啡豆','燕麦奶','白砂糖','可可粉','奶油奶酪','鲜酵母','杏仁粉'];
const metrics:Choices={stock:'库存金额',purchase:'采购金额',flow:'出入库金额',slow:'滞销金额',sales:'销售额',orders:'订单数',about:'助手资料',skills:'可用能力'};
const example:Choices={stock:'486,920.80',purchase:'68,340.00',flow:'32,500.00',slow:'6,782.00',sales:'128,470.00',orders:'2,416'};
export default function ThirdPane({state}:{state:string}){
  const [open,setOpen]=useState(true),[wide,setWide]=useState(false);
  const [section,sectionTo]=useState<Section>('warehouse'),[area,setArea]=useState('central');
  const [active,setActive]=useState<Choices>({central:'purchase',store:'flow',robot:'about','chart-line':'sales'});
  const [saved,save]=useState<Record<string,{range:Range;scope:string}>>({});
  const [draft,edit]=useState('全部品牌'),[dates,setDates]=useState(()=>preset('month'));
  const [expanded,expand]=useState(false),dialogId=useId(),bar=useRef<HTMLDivElement>(null);
  const [dims,setDims]=useState<Choices>({});
  const [text,write]=useState(''),[queries,search]=useState<Choices>({});
  const filter=useRef<HTMLDialogElement>(null),body=useRef<HTMLDivElement>(null),positions=useRef<Record<string,number>>({});
  const supply=section==='warehouse',bot=section==='robot',group=supply?area:section;
  const options:Choices=bot?{about:'资料',skills:'能力'}:!supply?{sales:'销售',orders:'订单'}:area==='central'?views:{flow:'出入库',stock:'当前库存',slow:'异常动销'};
  const view=active[group],slot=group+'/'+view,snapshot=view==='stock';
  const initial=supply?'month':'yesterday';
  const {range,scope}=saved[slot]??{range:preset(initial),scope:'全部品牌'};
  const label=snapshot?'最新采集快照':range.from===range.to?range.from:range.from+' 至 '+range.to;
  const key=[slot,label,scope].join('/'),query=queries[key]||'',dim=dims[key]||'goods';
  const valid=snapshot||Boolean(dates.from&&dates.to&&dates.to>=dates.from&&dates.to<=today()&&(!supply||Date.parse(dates.to)-Date.parse(dates.from)<31*dayMs));
  const filtered=scope!=='全部品牌'||(!snapshot&&range.id==='custom');
  const forward=adjacent(range,1);
  const commit=(next:Range,brand=scope)=>{remember();save({...saved,[slot]:{range:next,scope:brand}})};
  useLayoutEffect(()=>{
    const el=filter.current;
    if(!expanded||!el||!bar.current)return;
    const place=()=>{
      const rect=bar.current!.getBoundingClientRect(),width=Math.min(372,rect.width,innerWidth-20);
      const top=Math.max(8,Math.min(rect.bottom+4,innerHeight-180));
      Object.assign(el.style,{width:width+'px',top:top+'px',left:Math.max(10,Math.min(rect.right-width,innerWidth-width-10))+'px',maxHeight:innerHeight-top-10+'px'});
    };
    place();el.showModal();window.addEventListener('resize',place);
    return ()=>{window.removeEventListener('resize',place);el.close()};
  },[expanded]);
  const remember=()=>{
    if(open&&state==='normal'&&body.current)positions.current[key]=body.current.scrollTop;
  };
  const select=(id:string)=>{remember();setActive({...active,[group]:id})};
  useLayoutEffect(()=>{
    const el=body.current;
    if(!el||!open||state!=='normal')return;
    el.scrollTop=positions.current[key]||0;

  },[key,open,state]);
  const list=dim==='supplier'?['示例供应商 A','示例供应商 B']:goods;
  const rows=list.filter(x=>x.includes(query));
  return <div className="gt-demo" data-open={open} data-wide={wide}>
    <div className="gt-room"><aside><b>我的 Bot</b><span>小金矿</span><strong>小葫芦</strong><span>小算盘</span></aside>
    <div className="gt-chat"><b>小葫芦</b><div><Icon name="warehouse"/><h2>查看仓库经营情况</h2>
      <button onClick={()=>{remember();sectionTo('warehouse');setOpen(true)}}>供应链看板 <Icon name="chevron-right"/></button></div>
      <textarea aria-label="消息草稿" placeholder="给小葫芦发消息…" value={text} onChange={e=>write(e.target.value)}/></div></div>
    <section className="gt-pane" hidden={!open} aria-label="第三屏">
      <header><div><b>{sections[section]}</b><small>{bot?'小葫芦':label+' · '+scope}</small></div>
        <button aria-label={wide?'恢复宽度':'放大第三屏'} aria-pressed={wide} onClick={()=>setWide(!wide)}><Icon name={wide?'collapse':'expand'}/></button></header>
      <div className="gt-fixed">
        {supply&&<Tabs label="仓库范围" options={areas} value={area} change={id=>{remember();setArea(id)}}/>}
        <Tabs label="业务视图" options={options} value={view} change={select}/>
        {!bot&&<div className="gt-period" ref={bar}><div role="group" aria-label="快捷营业日期">
          <button aria-label="上一周期" disabled={snapshot} onClick={()=>commit(adjacent(range,-1))}><Icon name="chevron-left"/></button>
          {Object.entries(periods).map(([id,name])=><button key={id} disabled={snapshot} aria-pressed={!snapshot&&range.id===id&&range.from===preset(id).from&&range.to===preset(id).to} onClick={()=>commit(preset(id))}>{name}</button>)}
          <button aria-label="下一周期" disabled={snapshot||forward.to>today()} onClick={()=>commit(forward)}><Icon name="chevron-right"/></button></div>
          <button aria-label={filtered?'筛选（已应用条件）':'筛选'} data-active={filtered} aria-haspopup="dialog" aria-expanded={expanded} aria-controls={dialogId} onClick={()=>{edit(scope);setDates(range);expand(true)}}><Icon name="sliders"/></button></div>}
        {snapshot&&<small>最新采集快照 · 暂无历史日终数据</small>}
      </div>
      <div className="gt-body" ref={body} onScroll={remember} aria-busy={state==='loading'}>
        {state==='loading'?<div className="gt-center"><span role="status" aria-label="正在读取资料" className="gt-wave">{Array.from({length:6},(_,i)=><i key={i} aria-hidden="true" style={{animationDelay:(i*110-1320)+'ms'}}/>)}</span></div>
        :state!=='normal'?<div className="gt-center">{state==='empty'?'当前范围暂无数据':state==='revoked'?'权限已撤回':'数据已过期，请重新查询'}</div>
        :<>
        {bot?<p>{view==='about'?'小葫芦 · 供应链业务助手':'库存查询、出入库明细、采购分析'}</p>:<>
        <p>{supply?areas[area]:sections[section]} · 示例数据</p>
        {view==='purchase'&&<Tabs label="采购分析维度" options={{goods:'按商品',supplier:'按供应商'}} value={dim} change={id=>{setDims({...dims,[key]:id});search({...queries,[key]:''})}}/>}
        <article><span>{metrics[view]}</span><strong>{example[view]}</strong></article>
        <h3>{options[view]}明细</h3>
        <input aria-label={dim==='supplier'?'搜索供应商':'搜索商品'} type="search" placeholder={dim==='supplier'?'搜索供应商':'搜索商品'} value={query} onChange={e=>search({...queries,[key]:e.target.value})}/>
        {rows.map(x=><div className="gt-row" key={x}>{x}<span>{(list.indexOf(x)+2)*137}</span></div>)}
        {!rows.length&&<p>没有匹配商品</p>}</>}</>}
      </div>
      <dialog id={dialogId} ref={filter} aria-label="筛选条件" onCancel={e=>{e.preventDefault();expand(false)}} onClick={e=>{if(e.target===e.currentTarget)expand(false)}}>
        <form onSubmit={e=>{e.preventDefault();if(valid){commit(snapshot?range:dates,draft);expand(false)}}}>
          <label>品牌<select value={draft} onChange={e=>edit(e.target.value)}><option>全部品牌</option><option>示例品牌</option></select></label>
          {!snapshot&&<><div className="gt-quick">{Object.entries(periods).map(([id,name])=><button type="button" key={id} aria-pressed={dates.id===id} onClick={()=>setDates(preset(id))}>{name}</button>)}</div>
          {(['from','to'] as const).map(k=><label key={k}>{k==='from'?'开始日期':'结束日期'}<input required type="date" max={today()} value={dates[k]} onChange={e=>setDates({...dates,id:'custom',[k]:e.target.value})}/></label>)}
          {!valid&&<small role="alert">请检查起止日期，截止日不能晚于今天{supply?'，单据范围最多 31 天':''}。</small>}</>}
          <div><button type="button" onClick={()=>{edit('全部品牌');setDates(preset(initial))}}>恢复默认</button><button type="button" onClick={()=>expand(false)}>取消</button><button disabled={!valid}>应用筛选</button></div>
        </form></dialog>
    </section>
    <aside className="gt-rail" aria-label="第三屏入口">
      <button aria-expanded={open} aria-label={open?'收起第三屏':'展开第三屏'} onClick={()=>{remember();setOpen(!open)}}><Icon name={open?'chevron-right':'chevron-left'}/></button>
      {(Object.keys(sections) as Section[]).map(id=><button key={id} title={sections[id]} aria-label={sections[id]} aria-pressed={open&&section===id} onClick={()=>{remember();sectionTo(id);setOpen(true)}}><Icon name={id}/></button>)}
    </aside>
  </div>
}
