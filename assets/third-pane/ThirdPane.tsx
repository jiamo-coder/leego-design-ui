'use client';
import {useLayoutEffect,useRef,useState,type KeyboardEvent} from 'react';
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
    <button key={id} role="tab" aria-selected={id===value} tabIndex={id===value?0:-1} onKeyDown={move} onClick={()=>change(id)}>{title}</button>)}</div>
}
const sections={robot:'助手资料',warehouse:'供应链看板','chart-line':'经营看板'};
type Section=keyof typeof sections;
const areas:Choices={store:'门店仓库',central:'供应链仓库'};
const views:Choices={purchase:'采购',flow:'出入库',stock:'当前库存',slow:'异常动销'};
const periods:Choices={today:'今日',yesterday:'昨日',week:'本周',month:'本月',recent:'近30天'};
const goods=['冷藏鲜奶','黄油','低筋面粉','抹茶粉','淡奶油','咖啡豆','燕麦奶','白砂糖','可可粉','奶油奶酪','鲜酵母','杏仁粉'];
const metrics:Choices={stock:'库存金额',purchase:'采购金额',flow:'出入库金额',slow:'滞销金额',sales:'销售额',orders:'订单数',about:'助手资料',skills:'可用能力'};
const example:Choices={stock:'486,920.80',purchase:'68,340.00',flow:'32,500.00',slow:'6,782.00',sales:'128,470.00',orders:'2,416'};
export default function ThirdPane({state}:{state:string}){
  const [open,setOpen]=useState(true),[wide,setWide]=useState(false);
  const [section,sectionTo]=useState<Section>('warehouse'),[area,setArea]=useState('central');
  const [active,setActive]=useState<Choices>({central:'stock',store:'flow',robot:'about','chart-line':'sales'});
  const [period,setPeriod]=useState('yesterday'),[offset,step]=useState(0);
  const [scope,apply]=useState('全部品牌'),[draft,edit]=useState(scope);
  const [text,write]=useState(''),[queries,search]=useState<Choices>({});
  const filter=useRef<HTMLDialogElement>(null),body=useRef<HTMLDivElement>(null),positions=useRef<Record<string,number>>({});
  const supply=section==='warehouse',bot=section==='robot',group=supply?area:section;
  const options:Choices=bot?{about:'资料',skills:'能力'}:!supply?{sales:'销售',orders:'订单'}:area==='central'?views:{flow:'出入库',stock:'当前库存',slow:'异常动销'};
  const view=active[group],key=[group,view,period,offset,scope].join('/'),query=queries[key]||'';
  const remember=()=>{
    if(open&&state==='normal'&&body.current)positions.current[key]=body.current.scrollTop;
  };
  const select=(id:string)=>{remember();setActive({...active,[group]:id})};
  useLayoutEffect(()=>{
    const el=body.current;
    if(!el||!open||state!=='normal')return;
    el.scrollTop=positions.current[key]||0;

  },[key,open,state]);
  const rows=goods.filter(x=>x.includes(query));
  return <div className="gt-demo" data-open={open} data-wide={wide}>
    <div className="gt-room"><aside><b>我的 Bot</b><span>小金矿</span><strong>小葫芦</strong><span>小算盘</span></aside>
    <div className="gt-chat"><b>小葫芦</b><div><Icon name="warehouse"/><h2>查看仓库经营情况</h2>
      <button onClick={()=>{remember();sectionTo('warehouse');setOpen(true)}}>供应链看板 <Icon name="chevron-right"/></button></div>
      <textarea aria-label="消息草稿" placeholder="给小葫芦发消息…" value={text} onChange={e=>write(e.target.value)}/></div></div>
    <section className="gt-pane" hidden={!open} aria-label="第三屏">
      <header><div><b>{sections[section]}</b><small>{bot?'小葫芦':periods[period]+(offset?' · 偏移 '+offset+' 期':'')+' · '+(supply?areas[area]:scope)}</small></div>
        <button aria-label={wide?'恢复宽度':'放大第三屏'} aria-pressed={wide} onClick={()=>setWide(!wide)}><Icon name={wide?'collapse':'expand'}/></button></header>
      {!bot&&<div className="gt-fixed">
        <div className="gt-period"><div><button aria-label="上期" onClick={()=>step(offset-1)}><Icon name="chevron-left"/></button>
        {Object.entries(periods).map(([id,name])=><button key={id} aria-pressed={period===id} onClick={()=>{setPeriod(id);step(0)}}>{name}</button>)}
        <button aria-label="下期" onClick={()=>step(offset+1)}><Icon name="chevron-right"/></button></div>
        <button aria-label="筛选" aria-pressed={scope!=='全部品牌'} onClick={()=>{edit(scope);filter.current?.showModal()}}><Icon name="sliders"/></button></div>
        {supply&&<Tabs label="仓库范围" options={areas} value={area} change={id=>{remember();setArea(id)}}/>}</div>}
      <div className="gt-body" ref={body} onScroll={remember} aria-busy={state==='loading'}>
        {state==='loading'?<div className="gt-center"><span role="status" aria-label="正在读取资料" className="gt-wave">{Array.from({length:6},(_,i)=><i key={i} style={{animationDelay:(i*110-1320)+'ms'}}/>)}</span></div>
        :state!=='normal'?<div className="gt-center">{state==='empty'?'当前范围暂无数据':state==='revoked'?'权限已撤回':'数据已过期，请重新查询'}</div>
        :<><Tabs label="业务视图" options={options} value={view} change={select}/>
        {bot?<p>{view==='about'?'小葫芦 · 供应链业务助手':'库存查询、出入库明细、采购分析'}</p>:<>
        <p>{scope} · {periods[period]} · 示例数据</p>
        <article><span>{metrics[view]}</span><strong>{example[view]}</strong></article>
        <h3>{options[view]}明细</h3>
        <input aria-label="搜索商品" type="search" placeholder="搜索商品" value={query} onChange={e=>search({...queries,[key]:e.target.value})}/>
        {rows.map(x=><div className="gt-row" key={x}>{x}<span>{(goods.indexOf(x)+2)*137}</span></div>)}
        {!rows.length&&<p>没有匹配商品</p>}</>}</>}
      </div>
      <dialog ref={filter} aria-label="筛选品牌"><form method="dialog"><label>品牌<select value={draft} onChange={e=>edit(e.target.value)}><option>全部品牌</option><option>示例品牌</option></select></label>
        <button type="button" onClick={()=>edit('全部品牌')}>恢复默认</button><button>取消</button><button onClick={()=>apply(draft)}>应用</button></form></dialog>
    </section>
    <aside className="gt-rail" aria-label="第三屏入口">
      <button aria-expanded={open} aria-label={open?'收起第三屏':'展开第三屏'} onClick={()=>{remember();setOpen(!open)}}><Icon name={open?'chevron-right':'chevron-left'}/></button>
      {(Object.keys(sections) as Section[]).map(id=><button key={id} title={sections[id]} aria-label={sections[id]} aria-pressed={open&&section===id} onClick={()=>{remember();sectionTo(id);setOpen(true)}}><Icon name={id}/></button>)}
    </aside>
  </div>
}
