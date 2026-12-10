import { useMemo, useState } from 'react';
import { create, all } from 'mathjs';
import { Calculator, History, Delete, Moon, Sun, Copy, Check, Sparkles, Command, X } from 'lucide-react';

const math = create(all, { number: 'BigNumber', precision: 64 });
type Entry = { expression: string; result: string };
const keys = [
  ['sin(', 'cos(', 'tan(', 'π', 'e'],
  ['asin(', 'acos(', 'atan(', '√(', 'x^2'],
  ['log(', 'ln(', 'log2(', '(', ')'],
  ['7','8','9','÷','⌫'], ['4','5','6','×','AC'], ['1','2','3','−','+'],
  ['±','0','.','%','=']
];
const pretty = (s: string) => s.replaceAll('*','×').replaceAll('/','÷');
export default function App() {
  const [expression,setExpression] = useState('');
  const [result,setResult] = useState('0');
  const [history,setHistory] = useState<Entry[]>([]);
  const [angle,setAngle] = useState<'DEG'|'RAD'>('DEG');
  const [showHistory,setShowHistory] = useState(false);
  const [copied,setCopied] = useState(false);
  const [dark,setDark] = useState(true);
  const live = useMemo(() => {
    if (!expression.trim()) return '';
    try {
      const scope = angle === 'DEG' ? {
        sin:(x:number)=>Math.sin(x*Math.PI/180), cos:(x:number)=>Math.cos(x*Math.PI/180),
        tan:(x:number)=>Math.tan(x*Math.PI/180), asin:(x:number)=>Math.asin(x)*180/Math.PI,
        acos:(x:number)=>Math.acos(x)*180/Math.PI, atan:(x:number)=>Math.atan(x)*180/Math.PI
      } : {};
      const v = math.evaluate(expression.replace(/√\(/g,'sqrt(').replace(/×/g,'*').replace(/÷/g,'/').replace(/π/g,'pi').replace(/\be\b/g,'e').replace(/(\d)(%)/g,'($1/100)'),scope);
      return math.format(v,{precision:14});
    } catch { return ''; }
  },[expression,angle]);
  const insert = (key:string) => {
    if (key === 'AC') { setExpression(''); setResult('0'); return; }
    if (key === '⌫') { setExpression(v=>v.slice(0,-1)); return; }
    if (key === '=') { calculate(); return; }
    if (key === '±') { setExpression(v=>v.startsWith('-')?v.slice(1):'-'+v); return; }
    if (key === 'x^2') { setExpression(v=>v+'^2'); return; }
    if (key === 'π' || key === 'e') { setExpression(v=>v+key); return; }
    setExpression(v=>v+key);
  };
  const calculate = () => {
    if (!expression.trim()) return;
    try {
      const scope = angle === 'DEG' ? {
        sin:(x:number)=>Math.sin(x*Math.PI/180), cos:(x:number)=>Math.cos(x*Math.PI/180),
        tan:(x:number)=>Math.tan(x*Math.PI/180), asin:(x:number)=>Math.asin(x)*180/Math.PI,
        acos:(x:number)=>Math.acos(x)*180/Math.PI, atan:(x:number)=>Math.atan(x)*180/Math.PI
      } : {};
      const normalized = expression.replace(/√\(/g,'sqrt(').replace(/×/g,'*').replace(/÷/g,'/').replace(/π/g,'pi').replace(/(\d)%/g,'($1/100)');
      const value = math.evaluate(normalized,scope);
      const formatted = math.format(value,{precision:14});
      setResult(formatted); setHistory(h=>[{expression,result:formatted},...h].slice(0,30));
    } catch { setResult('Invalid expression'); }
  };
  const copy = async () => { try { await navigator.clipboard.writeText(result); setCopied(true); setTimeout(()=>setCopied(false),1200); } catch {} };
  const useHistory = (item:Entry) => { setExpression(item.expression); setResult(item.result); setShowHistory(false); };
  return <main className={dark?'app':'app light'}>
    <header className="topbar"><a className="brand" href="#"><span className="brand-icon"><Calculator size={20}/></span><span>omni<span className="brand-dot">.</span></span></a><div className="top-actions"><span className="status"><i/> READY TO CALCULATE</span><button className="icon-btn" onClick={()=>setShowHistory(!showHistory)} aria-label="History"><History size={18}/></button><button className="icon-btn" onClick={()=>setDark(!dark)} aria-label="Toggle theme">{dark?<Sun size={18}/>:<Moon size={18}/>}</button></div></header>
    <section className="hero"><div className="eyebrow"><Sparkles size={14}/> PRECISION MATH ENGINE</div><h1>Think beyond<br/><span>the numbers.</span></h1><p>A powerful scientific workspace for everyday calculations<br className="desktop"/> and complex mathematical expressions.</p></section>
    <section className="workspace">
      <div className="calc-card">
        <div className="calc-head"><div><div className="panel-label">SCIENTIFIC CALCULATOR</div><div className="panel-sub">Standard · Advanced functions</div></div><button className="angle-toggle" onClick={()=>setAngle(angle==='DEG'?'RAD':'DEG')}>{angle}</button></div>
        <div className="display"><div className="expression">{pretty(expression)||<span className="placeholder">Enter an expression</span>}</div><div className="result-row"><div className="result">{live||result}</div><button className="copy-btn" onClick={copy} title="Copy result">{copied?<Check size={17}/>:<Copy size={17}/>}</button></div></div>
        <div className="keypad">{keys.map((row,i)=><div className="key-row" key={i}>{row.map((key,j)=><button key={key} className={'key '+(['÷','×','−','+','='].includes(key)?'operator ':'')+(['AC','⌫'].includes(key)?'utility ':'')+(['sin(','cos(','tan(','asin(','acos(','atan(','√(','log(','ln(','log2(','π','e','x^2'].includes(key)?'function ':'')+(key==='='?'equals':'')} onClick={()=>insert(key)}>{key==='⌫'?<Delete size={18}/>:key}</button>)}</div>)}</div>
        <div className="calc-foot"><span><Command size={13}/> Supports mathjs expressions</span><span>64-digit precision engine</span></div>
      </div>
      <aside className="side-panel">
        <div className="side-card"><div className="side-title"><span className="title-icon"><Sparkles size={16}/></span><h3>Quick functions</h3></div><p className="side-desc">Tap a function to add it to your expression.</p><div className="quick-grid">{[['√','sqrt('],['xⁿ','^'],['n!','!'],['log₁₀','log10('],['ln','ln('],['abs','abs('],['floor','floor('],['ceil','ceil(']].map(([label,value])=><button key={label} onClick={()=>setExpression(v=>v+value)}><b>{label}</b></button>)}</div></div>
        <div className="side-card tips"><div className="side-title"><span className="title-icon"><Command size={16}/></span><h3>Expression examples</h3></div><div className="example" onClick={()=>setExpression('sqrt(144) + 5^2')}><code>sqrt(144) + 5^2</code><span>Roots & powers</span></div><div className="example" onClick={()=>setExpression('sin(30) + cos(60)')}><code>sin(30) + cos(60)</code><span>Trigonometry ({angle})</span></div><div className="example" onClick={()=>setExpression('mean([12, 18, 25, 30])')}><code>mean([12, 18, 25, 30])</code><span>Statistics</span></div></div>
        <div className="engine-note"><span className="pulse"/> <div><b>Math engine online</b><small>Powered by mathjs · Open source</small></div></div>
      </aside>
    </section>
    <footer><span>OMNI CALCULATOR <i>© 2026</i></span><span>BUILT FOR CURIOUS MINDS</span></footer>
    {showHistory&&<div className="drawer-backdrop" onClick={()=>setShowHistory(false)}><section className="history-drawer" onClick={e=>e.stopPropagation()}><div className="drawer-head"><div><span className="panel-label">YOUR WORKSPACE</span><h2>Calculation history</h2></div><button className="icon-btn" onClick={()=>setShowHistory(false)}><X size={18}/></button></div>{history.length===0?<p className="empty">Your calculations will appear here.</p>:<>{history.map((item,i)=><button className="history-item" key={i} onClick={()=>useHistory(item)}><span>{pretty(item.expression)}</span><b>{item.result}</b></button>)}<button className="clear-history" onClick={()=>setHistory([])}>Clear history</button></>}</section></div>}
  </main>;
}
