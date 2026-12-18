'use client';
import {useId,useLayoutEffect,useRef,useState,type KeyboardEvent,type Ref} from 'react';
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
// The title and quick tabs share a single non-scrolling boundary.
export type DateControls={
  anchor:Ref<HTMLDivElement>;range:Range;dialogId:string;expanded:boolean;filtered:boolean;
  snapshot?:boolean;historyOnly?:boolean;nextDisabled:boolean;previousDisabled?:boolean;
  onStep:(delta:1|-1)=>void;onQuick:(id:string)=>void;onFilter:()=>void
};
export function ThirdPaneHeader({title,summary,wide,toggle,controls:c}:{
  title:string;summary:string;wide:boolean;toggle:()=>void;controls?:DateControls
}){
  return <div className="gt-top" data-gt-header="v63">
    <header><div><b>{title}</b><small title={summary}>{summary}</small></div>
      <button type="button" aria-label={wide?'恢复宽度':'放大第三屏'} aria-pressed={wide} onClick={toggle}><Icon name={wide?'collapse':'expand'}/></button>
    </header>
    {c&&<div className="gt-period" ref={c.anchor}>
      <div role="group" aria-label="快捷营业日期">
        <button type="button" aria-label="上一周期" disabled={c.snapshot||c.previousDisabled} onClick={()=>c.onStep(-1)}><Icon name="chevron-left"/></button>
        {Object.entries(periods).filter(([id])=>!c.historyOnly||id!=='today').map(([id,name])=>{
          const bound=preset(id);
          return <button type="button" key={id} disabled={c.snapshot} aria-pressed={!c.snapshot&&c.range.id===id&&c.range.from===bound.from&&c.range.to===bound.to} onClick={()=>c.onQuick(id)}>{name}</button>
        })}
        <button type="button" aria-label="下一周期" disabled={c.snapshot||c.nextDisabled} onClick={()=>c.onStep(1)}><Icon name="chevron-right"/></button>
      </div>
      <button type="button" aria-label={c.filtered?'筛选（已应用条件）':'筛选'} data-active={c.filtered} aria-haspopup="dialog" aria-expanded={c.expanded} aria-controls={c.dialogId} onClick={c.onFilter}><Icon name="sliders"/></button>
    </div>}
  </div>
}
export function LeegoSelect({label,value,options,change}:{label:string;value:string;options:Choices;change:(key:string)=>void}){
  const id=useId(),trigger=useRef<HTMLButtonElement>(null),keys=Object.keys(options);
  const [index,highlight]=useState(-1),open=index>=0;
  const close=()=>highlight(-1);
  function choose(i:number){change(keys[i]);close();trigger.current?.focus()}
  function key(e:KeyboardEvent<HTMLButtonElement>){
    if(e.key==='Escape'&&open){e.preventDefault();e.stopPropagation();close();return}
    if(open&&(e.key==='Enter'||e.key===' ')){e.preventDefault();choose(index);return}
    const next=({ArrowDown:index+1,ArrowUp:index-1,Home:0,End:keys.length-1} as Record<string,number>)[e.key];
    if(next===undefined)return;
    e.preventDefault();highlight(open?(next+keys.length)%keys.length:Math.max(0,keys.indexOf(value)));
  }
  return <div className="gt-choice" onBlur={close}>
    <button ref={trigger} type="button" role="combobox" aria-label={label} aria-expanded={open} aria-controls={open?id:undefined}
      aria-activedescendant={open?id+index:undefined} onKeyDown={key} onClick={()=>highlight(open?-1:Math.max(0,keys.indexOf(value)))}>
      {options[value]}<Icon name="chevron-down"/>
    </button>
    {open&&<div role="listbox" aria-label={label} id={id}>
      {keys.map((k,i)=><div key={k} id={id+i} role="option" aria-selected={value===k} data-current={index===i}
        onMouseDown={e=>e.preventDefault()} onClick={()=>choose(i)}>{options[k]}{value===k&&<Icon name="check"/>}</div>)}
    </div>}
  </div>
}

export function RangeCalendar({range,change,max=today()}:{range:Range;change:(d:Range)=>void;max?:string}){
  const [end,setEnd]=useState(false),[month,move]=useState(range.from.slice(0,7));
  useLayoutEffect(()=>{if(range.id!=='custom'){setEnd(false);move(range.from.slice(0,7))}},[range]);
  const first=month+'-01',start=new Date(first),offset=(start.getUTCDay()+6)%7;
  const monthAt=(n:number)=>new Date(Date.UTC(start.getUTCFullYear(),start.getUTCMonth()+n,1)).toISOString().slice(0,7);
  const count=(Date.parse(monthAt(1)+'-01')-Date.parse(first))/dayMs;
  function choose(day:string){
    if(end&&day>=range.from){change({id:'custom',from:range.from,to:day});setEnd(false)}
    else{change({id:'custom',from:day,to:day});setEnd(true)}
  }
  return <div className="gt-calendar" role="group" aria-label="营业日期范围">
    <div className="gt-ends">{(['from','to'] as const).map(k=>
      <button type="button" key={k} aria-pressed={end===(k==='to')} onClick={()=>{setEnd(k==='to');move(range[k].slice(0,7))}}>
        <span>{k==='from'?'开始日期':'结束日期'}<Icon name="calendar"/></span>{range[k]}
      </button>)}</div>
    <div className="gt-month"><button type="button" aria-label="上个月" onClick={()=>move(monthAt(-1))}><Icon name="chevron-left"/></button>
      <strong aria-live="polite">{month.slice(0,4)} 年 {Number(month.slice(5))} 月</strong>
      <button type="button" aria-label="下个月" disabled={month>=max.slice(0,7)} onClick={()=>move(monthAt(1))}><Icon name="chevron-right"/></button></div>
    <div className="gt-days">
      {Array.from('一二三四五六日',d=><span key={d}>{d}</span>)}
      {Array.from({length:offset},(_,i)=><i key={i}/>)}
      {Array.from({length:count},(_,i)=>{
        const day=dateAt(first,i);
        return <button type="button" key={day} aria-label={day} disabled={day>max} aria-current={day===today()?'date':undefined}
          aria-pressed={day===range.from||day===range.to} data-between={day>range.from&&day<range.to} onClick={()=>choose(day)}>{i+1}</button>
      })}
    </div>
  </div>
}

const brands=['狗福福','柏善堂','章鱼北北'];
const allStores='全部有权门店';
const storeNames=(selected:string[])=>[allStores,...(selected.length?selected:brands).map(b=>b+' · 示例店')];
type Scope={brands:string[];store:string};
const emptyScope:Scope={brands:[],store:allStores};
export default function ThirdPane({state}:{state:string}){
  const [open,setOpen]=useState(true),[wide,setWide]=useState(false);
  const [section,sectionTo]=useState<Section>('chart-line'),[area,setArea]=useState('central');
  const [active,setActive]=useState<Choices>({central:'purchase',store:'flow',robot:'about','chart-line':'sales'});
  const [saved,save]=useState<Record<string,{range:Range;scope:Scope}>>({});
  const [draft,edit]=useState(emptyScope),[dates,setDates]=useState(()=>preset('month'));
  const [target,setTarget]=useState('sales');
  const [expanded,expand]=useState(false),dialogId=useId(),bar=useRef<HTMLDivElement>(null);
  const [dims,setDims]=useState<Choices>({});
  const [text,write]=useState(''),[queries,search]=useState<Choices>({});
  const filter=useRef<HTMLDialogElement>(null),body=useRef<HTMLDivElement>(null),positions=useRef<Record<string,number>>({});
  const supply=section==='warehouse',bot=section==='robot',group=supply?area:section;
  const options:Choices=bot?{about:'资料',skills:'能力'}:!supply?{sales:'销售',orders:'订单'}:area==='central'?views:{flow:'出入库',stock:'当前库存',slow:'异常动销'};
  const view=active[group],slot=group+'/'+view,snapshot=view==='stock';
  const initial=supply?'month':'today';
  const defaultScope=emptyScope;
  const reports:Choices=supply?options:{sales:'经营看板',orders:'订单看板'};
  const draftSnapshot=target==='stock';
  function chooseBrand(brand:string){
    const next=!brand?[]:draft.brands.includes(brand)?draft.brands.filter(b=>b!==brand):[...draft.brands,brand];
    const selected=next.length===brands.length?[]:next;
    edit({brands:selected,store:storeNames(selected).includes(draft.store)?draft.store:allStores});
  }
  const {range,scope}=saved[slot]??{range:preset(initial),scope:defaultScope};
  const label=snapshot?'最新采集快照':range.from===range.to?range.from:range.from+' 至 '+range.to;
  const scopeName=scope.store!==allStores?scope.store:scope.brands.join('、')||allStores;
  const key=[slot,label,scopeName].join('/'),query=queries[key]||'',dim=dims[key]||'goods';
  const valid=draftSnapshot||Boolean(dates.from&&dates.to&&dates.to>=dates.from&&dates.to<=today()&&(!supply||Date.parse(dates.to)-Date.parse(dates.from)<31*dayMs));
  const filtered=scopeName!==allStores||(!snapshot&&range.id==='custom');
  const forward=adjacent(range,1);
  const commit=(next:Range,brand=scope,id=view)=>{
    remember();save({...saved,[group+'/'+id]:{range:next,scope:brand}});
    if(id!==view)setActive({...active,[group]:id});
  };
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
    <div className="gt-chat"><b>{supply?'小葫芦':'小金矿'}</b><div><Icon name="warehouse"/><h2>查看经营情况</h2>
      <button onClick={()=>{remember();sectionTo('warehouse');setOpen(true)}}>供应链看板 <Icon name="chevron-right"/></button></div>
      <textarea aria-label="消息草稿" placeholder="输入消息…" value={text} onChange={e=>write(e.target.value)}/></div></div>
    <section className="gt-pane" hidden={!open} aria-label="第三屏">
      <ThirdPaneHeader title={supply||bot?sections[section]:reports[view]} summary={bot?'小金矿':label+' · '+scopeName} wide={wide} toggle={()=>setWide(!wide)}
        controls={bot?undefined:{
          anchor:bar, snapshot, range, filtered, expanded, dialogId,
          nextDisabled:forward.to>today(),
          onStep:n=>commit(n===1?forward:adjacent(range,-1)),
          onQuick:id=>commit(preset(id)),
          onFilter:()=>{setTarget(view);edit(scope);
            const isPreset=range.from===preset(range.id).from&&range.to===preset(range.id).to;
            setDates(isPreset?range:{...range,id:'custom'});expand(true)}
        }}/>
      <div className="gt-body" ref={body} onScroll={remember} aria-busy={state==='loading'}>
        {state==='loading'?<div className="gt-center"><span role="status" aria-label="正在读取资料" className="gt-wave">{Array.from({length:6},(_,i)=><i key={i} aria-hidden="true" style={{animationDelay:(i*110-1320)+'ms'}}/>)}</span></div>
        :state!=='normal'?<div className="gt-center">{state==='empty'?'当前范围暂无数据':state==='revoked'?'权限已撤回':'数据已过期，请重新查询'}</div>
        :<>
      <div className="gt-secondary">
        {supply&&<Tabs label="仓库范围" options={areas} value={area} change={id=>{remember();setArea(id)}}/>}
        {supply||bot?<Tabs label="业务视图" options={options} value={view} change={select}/>:null}
        {snapshot&&<small>最新采集快照 · 暂无历史日终数据</small>}
      </div>
        {bot?<p>{view==='about'?'小金矿 · 经营助手':'经营查询、门店分析'}</p>:<>
        <p>{supply?areas[area]:sections[section]} · 示例数据</p>
        {view==='purchase'&&<Tabs label="采购分析维度" options={{goods:'按商品',supplier:'按供应商'}} value={dim} change={id=>{setDims({...dims,[key]:id});search({...queries,[key]:''})}}/>}
        <article><span>{metrics[view]}</span><strong>{example[view]}</strong></article>
        {!supply&&<Tabs label="业务视图" options={options} value={view} change={select}/>}
        <h3>{options[view]}明细</h3>
        <input aria-label={dim==='supplier'?'搜索供应商':'搜索商品'} type="search" placeholder={dim==='supplier'?'搜索供应商':'搜索商品'} value={query} onChange={e=>search({...queries,[key]:e.target.value})}/>
        {rows.map(x=><div className="gt-row" key={x}>{x}<span>{(list.indexOf(x)+2)*137}</span></div>)}
        {!rows.length&&<p>没有匹配商品</p>}</>}</>}
      </div>
      <dialog id={dialogId} ref={filter} aria-label="筛选条件" onCancel={e=>{e.preventDefault();expand(false)}} onClick={e=>{if(e.target===e.currentTarget)expand(false)}}>
        {expanded&&<form onSubmit={e=>{e.preventDefault();if(valid){commit(draftSnapshot?range:dates,draft,target);expand(false)}}}>
          <div className="gt-filter-title"><strong>筛选条件</strong><button type="button" aria-label="取消筛选" onClick={()=>expand(false)}>×</button></div>
          <div className="gt-scope"><span>查询内容</span><LeegoSelect label="查询内容" value={target} change={setTarget} options={reports}/></div>
          <div className="gt-scope"><span>品牌<small>可多选</small></span>
            <div className="gt-brands" role="group" aria-label="品牌可多选">{['',...brands].map(b=>
              <button type="button" key={b} aria-pressed={b?draft.brands.includes(b):!draft.brands.length} onClick={()=>chooseBrand(b)}>{b||'全部品牌'}</button>)}</div>
          </div>
          <div className="gt-scope"><span>门店</span><LeegoSelect label="门店" value={draft.store} change={store=>edit({...draft,store})} options={Object.fromEntries(storeNames(draft.brands).map(store=>[store,store]))}/></div>
          {!draftSnapshot?<><div className="gt-scope"><span>日期</span><div className="gt-quick">{Object.entries({...periods,custom:'自定义'}).map(([id,name])=>
            <button type="button" key={id} aria-pressed={dates.id===id} onClick={()=>setDates(id==='custom'?{...dates,id}:preset(id))}>{name}</button>)}</div></div>
          {dates.id==='custom'&&<RangeCalendar range={dates} change={setDates}/>}
          {!valid&&<small role="alert">请检查起止日期，截止日不能晚于今天{supply?'，单据范围最多 31 天':''}。</small>}</>:<small>最新采集快照 · 暂无历史日终数据</small>}
          <div className="gt-actions"><button type="button" onClick={()=>{setTarget(view);edit(defaultScope);setDates(preset(initial))}}>恢复默认</button><button disabled={!valid}>应用筛选</button></div>
        </form>}</dialog>
    </section>
    <aside className="gt-rail" aria-label="第三屏入口">
      <button aria-expanded={open} aria-label={open?'收起第三屏':'展开第三屏'} onClick={()=>{remember();setOpen(!open)}}><Icon name={open?'chevron-right':'chevron-left'}/></button>
      {(Object.keys(sections) as Section[]).map(id=><button key={id} title={sections[id]} aria-label={sections[id]} aria-pressed={open&&section===id} onClick={()=>{remember();sectionTo(id);setOpen(true)}}><Icon name={id}/></button>)}
    </aside>
  </div>
}
