import React,{useEffect,useRef,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {Heart,Sun,Moon,Shuffle,ArrowLeft,ArrowUpRight,Search,X,Utensils,Globe,ChevronDown,BookOpen,Home,Printer,Leaf,Sprout} from 'lucide-react'
import './style.css'
import choices from './diet.json'
const diets:Record<string,{vegetarian?:boolean,light?:string}>=choices
const labels=(r:Recipe)=>[diets[r.id]?.vegetarian?'Vegetáriánus':'',diets[r.id]?.light?'Könnyebb fogás':''].filter(Boolean)


type Recipe={id:string,title:string,subtitle:string,category:string,image:string,imageUnavailable?:boolean,url:string,cuisines?:string[]}
const all:Recipe[]=(window as any).RECIPE_DATA
const tips:Record<string,string>={
 'Sült Virsli':'Mustárral, rozskenyérrel és ropogós csemegeuborkával.',
 'Tükörtojás':'Vajas pirítóson, snidlinggel és friss paradicsommal.',
 'Tükörtojásos sonkás kenyér':'Szórj rá újhagymát, kínálj mellé retket.',
 'Rántotta':'Reszelt sajttal és kaliforniai paprikával.',
 'Hagymás rántotta':'Egy szelet kovászos kenyérrel és savanyú uborkával.',
 'Szalonnás Tojásrántotta':'Friss paprikával, paradicsommal és pirítóssal.',
 'Omlett':'Hajts bele spenótot és morzsolj rá egy kis fetát.',
 'Sajtos Omlett':'Próbáld füstölt sajttal és egy marék rukkolával.',
 'Bundáskenyér':'Fokhagymás tejföllel, lilahagymával és forró teával.'
}
const cats=['Mind','Reggeli','Ebéd','Vacsora','Leves','Desszert','Szósz']
const names=['','reggeli','ebéd','vacsora','leves','süti','szósz']
const meals=['Reggeli','Ebéd','Vacsora']
const dinner=(r:Recipe)=>['Ebéd','Leves'].includes(r.category) ||
 (r.category==='Reggeli' && !tips[r.title] && /szendvics|sandwich|pirítós|tortilla|tonhal|tojáskrém|muffuletta/i.test(r.title))
const cuisines=[...new Set(all.flatMap(x=>x.cuisines||[]))].sort((a,b)=>a.localeCompare(b,'hu'))
const norm=(s:string)=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
const addr=(s:string)=>s.startsWith('./')?'../'+s.slice(2):s
const photo=(r:Recipe)=>!r.imageUnavailable&&r.image
function Picture({r}:{r:Recipe}){
 const [failed,set]=useState(false)
 return !photo(r)||failed?<div className="paper">{tips[r.title]?'Reggeli ötlet':r.category}</div>:<img src={addr(r.image)} loading="lazy" alt={r.title} onError={()=>set(true)}/>
}
function read(key:string,def:any){try{return JSON.parse(localStorage.getItem('mifo.'+key)||'null')??def}catch{return def}}
function save(k:string,v:any){try{localStorage.setItem('mifo.'+k,JSON.stringify(v))}catch{}}
const pool=all.filter(x=>['marha_burrito.jpg','nachos.jpg','gyrostal.jpg','pizza.jpg','fish_curry2.jpg','rantott_sajt.jpg','pesztos_rolad.jpg'].includes(x.image.split('/').pop()!))
const today=new Date()
const hero=pool[(Math.floor(Date.UTC(today.getFullYear(),today.getMonth(),today.getDate())/86400000)+2)%pool.length] || all.find(x=>x.category==='Ebéd')!
import details from './details.json'
const local=(r:Recipe)=>Object.hasOwn(details,r.id)
const link=(r:Recipe)=>local(r)?'#recept/'+r.id:addr(r.url)
const route=()=>all.find(x=>local(x)&&location.hash==='#recept/'+x.id)
function Detail({r,back,heart}:{r:Recipe,back:()=>void,heart:React.ReactNode}){
 const d=details[r.id as keyof typeof details]
 return <main className="detail">
 <div className="toolbar"><button onClick={back}><ArrowLeft/>Vissza a listához</button><button onClick={()=>window.print()}><Printer/>Nyomtatás</button></div>
 <section className="feature"><div className="pic"><Picture r={r}/>{heart}</div>
 <div><small>{[r.category,...r.cuisines||[],...labels(r)].join(' · ')}</small><h1>{r.title}</h1>
 {!d.intro.startsWith('Címkék')&&<p>{d.intro}</p>}
 <dl>{d.time.map((t,i)=>{const v=t.replace(/^(Előkészítés|Főzési idő|Adag|Egyszerűség) */,'').replace(/\.$/,'');return v?<div key={i}><dt>{['Előkészítés','Elkészítés','Adag','Nehézség'][i]}</dt><dd>{v}</dd></div>:null})}</dl></div></section>
 <div className="columns"><aside><h2>Hozzávalók</h2>{d.ing.map((x,i)=>x.endsWith(':')?<h3 key={i}>{x}</h3>:<label key={i}><input type="checkbox"/><span>{x}</span></label>)}</aside>
 <section><h2>Elkészítés</h2>{d.steps.map((x,i)=><div className="step" key={i}><em>{i+1}.</em><p>{x}</p></div>)}</section></div></main>
}
function App(){
 const [category,C]=useState('Mind'),[kitchen,K]=useState(''),[query,Q]=useState(''),[fav,F]=useState(false)
 const [liked,L]=useState<string[]>(()=>read('liked',[])),[theme,T]=useState(()=>{const t=read('theme','auto');return t==='auto'?(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):t})
 const [veg,V]=useState(false),[light,B]=useState(false)
 const [limit,N]=useState(12),[deck,D]=useState<Recipe[]>([]),[index,I]=useState(0)
 const dlg=useRef<HTMLDialogElement>(null),start=useRef(0)
 useEffect(()=>{document.documentElement.dataset.mode=theme;save('theme',theme)},[theme])
 useEffect(()=>{save('liked',liked)},[liked])
 useEffect(()=>{N(12)},[category,kitchen,query,fav,veg,light])
 const [detail,show]=useState(route)
 const scroll=useRef(0)
 useEffect(()=>{
  function sync(){
   const r=route()
   dlg.current?.close()
   if(r)scroll.current=window.scrollY
   show(r)
   requestAnimationFrame(()=>window.scrollTo(0,r?0:scroll.current))
  }
  window.addEventListener('hashchange',sync)
  return ()=>window.removeEventListener('hashchange',sync)
 },[])
 function leave(){
  if(!detail)return
  history.replaceState(null,'',location.pathname+location.search)
  show(undefined)
 }
 function home(){leave();reset();window.scrollTo(0,0)}
 const chooser=useRef<HTMLDialogElement>(null)
 const [menu,setMenu]=useState('Étkezések')
 function openMenu(name:string){setMenu(name);chooser.current?.showModal()}
 function choose(value:string){
  chooser.current?.close()
  leave()
  if(menu==='Étkezések') C(value)
  else K(value)
  requestAnimationFrame(()=>document.getElementById('tar')?.scrollIntoView())
 }
 const breakfast=category==='Reggeli'
 const items=all.filter(r=>(!veg||diets[r.id]?.vegetarian)&&(!light||diets[r.id]?.light)&&(!fav||liked.includes(r.id))&&(category==='Mind'||(category==='Vacsora'?dinner(r):r.category===category))&&(!tips[r.title]||breakfast||fav||query.trim()||((veg||light)&&category==='Mind'))&&(!kitchen||r.cuisines?.includes(kitchen))&&norm(query).trim().split(/\s+/).every(w=>norm([r.title,r.subtitle,r.category,...r.cuisines||[],...labels(r),diets[r.id]?.vegetarian?'vega':'',diets[r.id]?.light?'dietas konnyu':''].join(' ')).includes(w)))
 const current=deck[index]
 function draw(list:Recipe[]){
  const a=[...list]
  if(!a.length)return
  for(let n=a.length-1;n>0;n--){const j=Math.floor(Math.random()*(n+1));[a[n],a[j]]=[a[j],a[n]]}
  D(a);I(0);dlg.current?.showModal()
 }
 const next=()=>I(i=>(i+1)%deck.length)
 const reset=(c='Mind',f=false)=>{C(c);K('');Q('');F(f);V(false);B(false)}
 function go(c='Mind',f=false){leave();reset(c,f);requestAnimationFrame(()=>document.getElementById('tar')?.scrollIntoView())}
 function heart(r:Recipe){const on=liked.includes(r.id);return <button className="heart" aria-label={'Kedvenc – '+r.title} aria-pressed={on} onClick={()=>L(on?liked.filter(id=>id!==r.id):[...liked,r.id])}><Heart fill={on?'currentColor':'none'}/></button>}
 function tile(r:Recipe){return <article key={r.id}><a className="tile" href={link(r)}><div className="pic"><Picture r={r}/></div><small>{tips[r.title]?'Ötlet':r.category} {r.cuisines?.length?' · '+r.cuisines[0]:''}</small><strong>{r.title}</strong>{labels(r).length>0&&<span className="dietTag">{labels(r).join(' · ')}</span>}{light&&<span className="reason">{diets[r.id]?.light}</span>}</a>{heart(r)}</article>}
 const rank=(x:Recipe)=>x.imageUnavailable?3:pool.includes(x)&&x!==hero?0:x.image.startsWith('.')?1:2
 const main=items.filter(x=>!tips[x.title]).sort((a,b)=>rank(a)-rank(b)), simple=items.filter(x=>tips[x.title])
 const random=category==='Mind'&&!fav&&!query&&!veg&&!light&&!kitchen?items.filter(x=>x.category==='Ebéd'):items
 const name=names[cats.indexOf(category)]||(kitchen?kitchen.toLowerCase()+' étel':'recept')
 const mainLinks=<><button onClick={home}><Home/>Kezdőlap</button><button onClick={()=>go()}><BookOpen/>Receptek</button><button aria-haspopup="dialog" onClick={()=>openMenu('Étkezések')}><Utensils/>Étkezések<ChevronDown/></button><button aria-haspopup="dialog" onClick={()=>openMenu('Világ konyhái')}><Globe/>Világ konyhái<ChevronDown/></button><button onClick={()=>go('Mind',true)}><Heart/>Kedvencek {liked.length||''}</button></>
 return <><header><button className="brand" onClick={home}><img src="./mark.webp" alt=""/>Mi fő?</button><label className="finder"><Search/><input placeholder="Recept keresése, pl. gyros" aria-label="Keresés név vagy konyha szerint" type="search" value={query} onChange={e=>{leave();Q(e.target.value)}} onKeyDown={e=>{if(e.key==='Enter')e.currentTarget.blur()}}/></label>
 <nav>{mainLinks}</nav>
 <button className="mode" aria-label={theme==='dark'?'Világos mód':'Sötét mód'} onClick={()=>T(theme==='dark'?'light':'dark')}>{theme==='dark'?<Sun/>:<Moon/>}</button></header><div className="mobile-links">{mainLinks}</div>
 <dialog className="chooser" aria-labelledby="menu-title" ref={chooser} onClick={e=>{if(e.target===chooser.current)chooser.current.close()}}>
 <div className="body"><button className="close" aria-label="Bezárás" onClick={()=>chooser.current?.close()}><X/></button>
 <h2 id="menu-title">{menu}</h2><div className="options">
 {(menu==='Étkezések'?meals:cuisines).map(v=><button key={v} aria-pressed={menu==='Étkezések'?category===v:kitchen===v} onClick={()=>choose(v)}>{v}</button>)}
 </div></div></dialog>
 {detail?<Detail key={detail.id} r={detail} heart={heart(detail)} back={()=>{leave();requestAnimationFrame(()=>window.scrollTo(0,scroll.current))}}/>:<main>{!query.trim()&&!fav&&!veg&&!light&&!kitchen&&category==='Mind'&&<section className="hero"><div className="lead"><small>Ma az étlapon</small><h1>Mi legyen<br/><em>az ebéd?</em></h1>
 <button className="red" onClick={()=>draw(all.filter(r=>r.category==='Ebéd'))}><Shuffle/>Meglepetés ebéd</button></div>
 <a className="cover" href={link(hero)}><Picture r={hero}/><span>{hero.title} <ArrowUpRight/></span></a></section>}
 <section id="tar"><div className="row"><h2>{fav?'Kedvencek':breakfast?'Reggeli választó':'Recepttár'}</h2>
 {kitchen&&<button className="active-cuisine" onClick={()=>K('')} aria-label={kitchen+' szűrő törlése'}>{kitchen}<X/></button>}</div>
 <div className="dietRow" role="group" aria-label="Étrend">
 <button aria-pressed={veg} onClick={()=>V(!veg)}><Leaf/>Vegetáriánus</button>
 <button aria-pressed={light} onClick={()=>B(!light)}><Sprout/>Könnyebb fogások</button>
 </div>
 {veg&&<p className="note">Hús és hal nélkül, tojást és tejterméket tartalmazhatnak. Sajtból válassz vegetáriánus oltóval készültet.</p>}
 {light&&<p className="note">Ötletek könnyebb étkezésekhez. Az adagonkénti kalóriát és a speciális diétákat nem ellenőriztük.</p>}
 <div className="row filters">{cats.map(c=><button key={c} aria-pressed={category===c} onClick={()=>C(c)}>{c}</button>)}{random===items&&<button className="spin" disabled={!random.length} onClick={()=>draw(random)}><Shuffle/>Meglepetés {name}</button>}</div>
 {simple.length>0&&<><h3>Gyors ötletek</h3><div className="ideas">{simple.map(r=><button key={r.id} onClick={()=>draw([r])}>{r.title}<ArrowUpRight/></button>)}</div></>}
 <h3>{main.length} recept</h3><div className="grid">{main.slice(0,limit).map(tile)}</div>
 {main.length>limit&&<button className="more" onClick={()=>N(limit+12)}>További receptek</button>}
 {!items.length&&<p>Nincs találat. <button onClick={()=>reset()}>Összes recept</button></p>}</section></main>}
 <dialog ref={dlg} onClick={e=>{if(e.target===dlg.current)dlg.current.close()}}>{current&&<div className="inside" onTouchStart={e=>start.current=e.touches[0].clientX} onTouchEnd={e=>{const d=start.current-e.changedTouches[0].clientX;if(d>65)next();if(d< -65&&index)I(index-1)}}>
 <div className="pic"><Picture r={current} key={current.id}/></div>{heart(current)}<button className="close" aria-label="Bezárás" onClick={()=>dlg.current?.close()}><X/></button>
 <div className="body" aria-live="polite"><small>{tips[current.title]?'Reggeli ötlet':category==='Vacsora'?'Vacsora':current.category} {deck.length>1&&' · '+(index+1)+' / '+deck.length}</small><h2>{current.title}</h2>
 {tips[current.title]?<p>{tips[current.title]}</p>:null}
 {(!tips[current.title]||local(current))&&<a href={link(current)}>{tips[current.title]?"Részletes elkészítés":"Recept megnyitása"} <ArrowUpRight/></a>}
 {deck.length>1&&<div className="actions"><button aria-label="Előző" disabled={!index} onClick={()=>I(index-1)}><ArrowLeft/></button><button className="red" onClick={next}><Shuffle/>Mutass másikat</button></div>}</div></div>}</dialog></>
}
createRoot(document.getElementById('root')!).render(<App/>)
