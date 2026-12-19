import React,{useEffect,useMemo,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {Network,GitFork,BookOpen,ChartNoAxesCombined,FileText,Database,Braces,Menu,ExternalLink} from 'lucide-react'
import Workspace from './components/Workspace'
import {Relationships,Ontology,Statistics} from './components/ResearchPages'
import {Methods,Qualitative,Downloads} from './components/Interpretation'
import {loadAtlas} from './lib/data'
import {indexData,initialFilters} from './lib/graph'
import {VIEWS} from './lib/constants'
import './styles.css'
const tabs=[['graph','Explore',Network],['relationships','Relationships',GitFork],['ontology','Ontology',Braces],['statistics','Statistics',ChartNoAxesCombined],['methods','Methodology',BookOpen],['qualitative','Interpretation',FileText],['data','Data',Database]]
function readHash(){const p=new URLSearchParams(location.hash.slice(1));return {tab:tabs.some(t=>t[0]===p.get('tab'))?p.get('tab'):'graph',view:VIEWS.some(v=>v.id===p.get('view'))?p.get('view'):'macro',node:p.get('node')||'web'}}
function App({bundle}){
 const {data,layouts,structuralSets}=bundle,index=useMemo(()=>indexData(data),[data]),edgeIndex=useMemo(()=>Object.fromEntries(data.edges.map(e=>[e.id,e])),[data])
 const [route,setRoute]=useState(readHash),[filters,setFilters]=useState(()=>initialFilters(data)),[selection,setSelection]=useState(()=>{const r=readHash();return r.view==='micro'&&index[r.node]?{kind:'node',id:r.node}:null})
 const setTab=tab=>setRoute(r=>({...r,tab})),setView=view=>setRoute(r=>({...r,view})),setAnchor=node=>setRoute(r=>({...r,node}))
 useEffect(()=>{function onHash(){setRoute(readHash())}window.addEventListener('hashchange',onHash);return()=>window.removeEventListener('hashchange',onHash)},[])
 useEffect(()=>{const p=new URLSearchParams({tab:route.tab,view:route.view});if(route.view==='micro')p.set('node',route.node);const hash='#'+p.toString();if(location.hash!==hash)history.replaceState(null,'',hash)},[route])
 const focusNode=id=>{setFilters(initialFilters(data));setRoute({tab:'graph',view:'micro',node:id});setSelection({kind:'node',id})}
 const locateEdge=e=>{setFilters(initialFilters(data));setRoute({tab:'graph',view:'micro',node:e.source});setSelection({kind:'edge',id:e.id})}
 const openPredicate=k=>{setFilters(f=>({...f,predicate:k}));setTab('relationships')}
 return <><header className="app-header"><a className="brand" href="#tab=graph&view=macro" onClick={()=>setRoute({tab:'graph',view:'macro',node:'web'})}><div className="brand-mark"><Network size={23} strokeWidth={1.6}/></div><div><strong>Network Atlas</strong><span>CHRISTIAN RIGHT</span></div></a><nav aria-label="Primary navigation">{tabs.map(([id,label,Icon])=><button key={id} className={route.tab===id?'nav-item active':'nav-item'} aria-current={route.tab===id?'page':undefined} onClick={()=>setTab(id)}><Icon size={16}/><span>{label}</span></button>)}</nav></header>
 <div className="app-content">{/* Keep the graph mounted across tabs so filters and sidebar state persist. */}<div hidden={route.tab!=='graph'}><Workspace {...{data,index,edgeIndex,layouts,structuralSets,selection,setSelection,filters,setFilters,focusNode,setView,setAnchor}} view={route.view} anchor={index[route.node]?route.node:'web'}/></div>
 {route.tab==='relationships'&&<Relationships {...{data,index,filters,setFilters,locateEdge}}/>}{route.tab==='ontology'&&<Ontology data={data} openPredicate={openPredicate}/>}
 {route.tab==='statistics'&&<Statistics {...{data,index,focusNode}}/>}{route.tab==='methods'&&<Methods data={data}/>}
 {route.tab==='qualitative'&&<Qualitative data={data}/>}
 {route.tab==='data'&&<Downloads data={data}/>}</div><footer className="app-footer"><span>Exploratory snapshot · relationships do not imply ideological equivalence or endorsement.</span><button className="text-button" onClick={()=>setTab('methods')}>Research limitations <ExternalLink size={12}/></button></footer></>
}
function Boot(){const [bundle,setBundle]=useState(null),[error,setError]=useState(null)
 useEffect(()=>{const c=new AbortController();loadAtlas(c.signal).then(setBundle).catch(e=>{if(e.name!=='AbortError')setError(e.message)});return()=>c.abort()},[])
 if(error)return <div className="boot"><Network size={35}/><h1>Unable to load the atlas</h1><p>{error}</p><p>Serve the application via a static HTTP server (npm run dev or npm run preview).</p><button className="primary-button" onClick={()=>location.reload()}>Retry</button></div>
 if(!bundle)return <div className="boot"><div className="loading-ring"/><h1>Loading network atlas</h1><p>Reading the dataset and graph positions.</p></div>
 return <App bundle={bundle}/>
}
createRoot(document.getElementById('root')).render(<Boot/>)
