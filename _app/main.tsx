import React,{useEffect,useRef,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {Heart,Sun,Moon,Shuffle,ArrowLeft,ArrowUpRight,Search,X,Coffee,BookOpen,Home,Monitor} from 'lucide-react'
import './style.css'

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
const cats=['Mind','Reggeli','Ebéd','Leves','Desszert','Szósz']
const names=['','reggeli','ebéd','leves','süti','szósz']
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
function App(){
 const [category,C]=useState('Mind'),[kitchen,K]=useState(''),[query,Q]=useState(''),[fav,F]=useState(false)
 const [liked,L]=useState<string[]>(()=>read('liked',[])),[theme,T]=useState(()=>read('theme','auto'))
 const [limit,N]=useState(12),[deck,D]=useState<Recipe[]>([]),[index,I]=useState(0)
 const dlg=useRef<HTMLDialogElement>(null),start=useRef(0)
 useEffect(()=>{document.documentElement.dataset.mode=theme;save('theme',theme)},[theme])
 useEffect(()=>{save('liked',liked)},[liked])
 useEffect(()=>{N(12)},[category,kitchen,query,fav])
 const breakfast=category==='Reggeli'
 const items=all.filter(r=>(!fav||liked.includes(r.id))&&(category==='Mind'||r.category===category)&&(!tips[r.title]||breakfast||fav)&&(!kitchen||r.cuisines?.includes(kitchen))&&norm(query).trim().split(/\s+/).every(w=>norm([r.title,r.subtitle,r.category,...r.cuisines||[]].join(' ')).includes(w)))
 const current=deck[index]
 function draw(list:Recipe[]){
  const a=[...list]
  if(!a.length)return
  for(let n=a.length-1;n>0;n--){const j=Math.floor(Math.random()*(n+1));[a[n],a[j]]=[a[j],a[n]]}
  D(a);I(0);dlg.current?.showModal()
 }
 const next=()=>I(i=>(i+1)%deck.length)
 const reset=(c='Mind',f=false)=>{C(c);K('');Q('');F(f)}
 function go(c='Mind',f=false){reset(c,f);document.getElementById('tar')?.scrollIntoView()}
 function heart(r:Recipe){const on=liked.includes(r.id);return <button className="heart" aria-label={'Kedvenc – '+r.title} aria-pressed={on} onClick={()=>L(on?liked.filter(id=>id!==r.id):[...liked,r.id])}><Heart fill={on?'currentColor':'none'}/></button>}
 function tile(r:Recipe){return <article key={r.id}><button className="tile" onClick={()=>draw([r])}><div className="pic"><Picture r={r}/></div><small>{tips[r.title]?'Ötlet':r.category} {r.cuisines?.length?' · '+r.cuisines[0]:''}</small><strong>{r.title}</strong></button>{heart(r)}</article>}
 const rank=(x:Recipe)=>x.imageUnavailable?3:pool.includes(x)&&x!==hero?0:x.image.startsWith('.')?1:2
 const main=items.filter(x=>!tips[x.title]).sort((a,b)=>rank(a)-rank(b)), simple=items.filter(x=>tips[x.title])
 const random=category==='Mind'&&!fav&&!query&&!kitchen?items.filter(x=>x.category==='Ebéd'):items
 const name=names[cats.indexOf(category)]||'recept'
 return <><header><button className="brand" onClick={()=>{reset();window.scrollTo(0,0)}}><img src="./mark.webp" alt=""/>Mi fő?</button><span className="sub">Egyszerű receptek</span>
 <nav><button onClick={()=>{reset();window.scrollTo(0,0)}}><Home/>Kezdőlap</button><button onClick={()=>go()}><BookOpen/>Receptek</button><button onClick={()=>go('Reggeli')}><Coffee/>Reggeli</button><button onClick={()=>go('Mind',true)}><Heart/>Kedvencek {liked.length||''}</button></nav>
 <button className="mode" aria-label={'Téma: '+theme} title="Rendszer / sötét / világos" onClick={()=>T(theme==='auto'?'dark':theme==='dark'?'light':'auto')}>{theme==='auto'?<Monitor/>:theme==='dark'?<Moon/>:<Sun/>}</button></header>
 <main><section className="hero"><div className="lead"><small>Ma az étlapon</small><h1>Mi legyen<br/><em>az ebéd?</em></h1>
 <button className="red" onClick={()=>draw(all.filter(r=>r.category==='Ebéd'))}><Shuffle/>Meglepetés ebéd</button></div>
 <button className="cover" onClick={()=>draw([hero])}><Picture r={hero}/><span>{hero.title} <ArrowUpRight/></span></button></section>
 <section id="tar"><div className="row"><h2>{fav?'Kedvencek':breakfast?'Reggeli választó':'Recepttár'}</h2>
 <label><Search/><input placeholder="Mit ennél szívesen?" aria-label="Keresés" type="search" value={query} onChange={e=>Q(e.target.value)}/></label>
 <select aria-label="Konyha" value={kitchen} onChange={e=>K(e.target.value)}><option value="">Minden konyha</option>{cuisines.map(c=><option key={c}>{c}</option>)}</select></div>
 <div className="row filters">{cats.map(c=><button key={c} aria-pressed={category===c} onClick={()=>C(c)}>{c}</button>)}{random!==items?<button className="spin" onClick={()=>go('Reggeli')}><Coffee/>Reggeli választó</button>:<button className="spin" disabled={!random.length} onClick={()=>draw(random)}><Shuffle/>Meglepetés {name}</button>}</div>
 {simple.length>0&&<><h3>Gyors ötletek</h3><div className="ideas">{simple.map(r=><button key={r.id} onClick={()=>draw([r])}>{r.title}<ArrowUpRight/></button>)}</div></>}
 <h3>{main.length} recept</h3><div className="grid">{main.slice(0,limit).map(tile)}</div>
 {main.length>limit&&<button className="more" onClick={()=>N(limit+12)}>További receptek</button>}
 {!items.length&&<p>Nincs találat. <button onClick={()=>reset()}>Összes recept</button></p>}</section></main>
 <dialog ref={dlg} onClick={e=>{if(e.target===dlg.current)dlg.current.close()}}>{current&&<div className="inside" onTouchStart={e=>start.current=e.touches[0].clientX} onTouchEnd={e=>{const d=start.current-e.changedTouches[0].clientX;if(d>65)next();if(d< -65&&index)I(index-1)}}>
 <div className="pic"><Picture r={current} key={current.id}/></div>{heart(current)}<button className="close" aria-label="Bezárás" onClick={()=>dlg.current?.close()}><X/></button>
 <div className="body" aria-live="polite"><small>{tips[current.title]?'Reggeli ötlet':current.category} {deck.length>1&&' · '+(index+1)+' / '+deck.length}</small><h2>{current.title}</h2>
 {tips[current.title]?<p>{tips[current.title]}</p>:<a href={addr(current.url)} target="_blank" rel="noopener noreferrer">Recept megnyitása <ArrowUpRight/></a>}
 {deck.length>1&&<div className="actions"><button aria-label="Előző" disabled={!index} onClick={()=>I(index-1)}><ArrowLeft/></button><button className="red" onClick={next}><Shuffle/>Mutass másikat</button></div>}</div></div>}</dialog></>
}
createRoot(document.getElementById('root')!).render(<App/>)
