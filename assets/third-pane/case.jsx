import {useState,useRef} from 'react';
import {createRoot} from 'react-dom/client';
import ThirdPane,{LeegoSelect} from './ThirdPane';
import {checkThirdPane} from '../../scripts/check-third-pane.mjs';
import './case.css';

function Case(){
  const [state,setState]=useState('normal'),[message,report]=useState('');
  const [theme,setTheme]=useState('light dark');
  const sample=useRef(null);
  function inspect(){
    const el=sample.current.querySelector('.gt-pane:not([hidden]) [data-gt-header]');
    if(!el)return report('请先展开第三屏');
    const rail=el.querySelector('[role=group]');
    const mode=!rail?'info':rail.querySelectorAll('button:not(:disabled)').length===0?'snapshot':rail.querySelector('[aria-pressed=true]')?'date':'custom';
    try{
      checkThirdPane(el,mode);
      report('检查通过 · '+Math.round(el.getBoundingClientRect().height)+' px');
    }catch(e){report('请修正 · '+e.message)}
  }
  return <main>
    <div className="case-heading"><strong>Leego Design UI</strong><span>标准案例　/　v{__RELEASE__}</span></div>
    <div className="case-controls">
      <h1>第三屏顶部 <small>V63</small></h1>
      <LeegoSelect label="外观" value={theme} options={{'light dark':'跟随系统',light:'浅色',dark:'深色'}} change={v=>{document.documentElement.style.colorScheme=v;setTheme(v);report('')}}/>
      <LeegoSelect label="正文状态" value={state} options={{normal:'正常',loading:'加载中',empty:'空数据',stale:'数据过期',revoked:'撤权'}} change={v=>{setState(v);report('')}}/>
      <button onClick={inspect}>检查顶部</button>
    </div>
    <div ref={sample} onClickCapture={()=>report('')}><ThirdPane key={state==='revoked'?'revoked':'session'} state={state}/></div>
    <div className="case-note"><span>示例数据 · 标题 60 px　日期轨 36 px　筛选独立靠右　业务 Tab 在分隔线下</span><output>{message}</output></div>
  </main>
}
createRoot(document.querySelector('#root')).render(<Case/>);
