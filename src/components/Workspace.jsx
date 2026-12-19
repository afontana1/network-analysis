import React,{useMemo,useRef,useState,useEffect} from 'react'
import { Network,Boxes,GitFork,Focus,Grid3X3,CircleDot,ChartNoAxesCombined,Layers,Search,SlidersHorizontal,PanelRight,Plus,Minus,Maximize,Download,X,Info } from 'lucide-react'
import { VIEWS,VIEW_INFO,COLORS } from '../lib/constants'
import { filterGraph,scopeGraph,searchEntities,initialFilters } from '../lib/graph'
import { IconButton,Dot,Empty } from './ui'
import Filters from './Filters'
import GraphCanvas from './GraphCanvas'
import AlternativeViews from './AlternativeViews'
import Evidence from './Evidence'
const icons={Network,Boxes,GitFork,Focus,Grid3X3,CircleDot,ChartNoAxesCombined,Layers}
const defaultDisplay={colorBy:'milieu',sizeBy:'degree',labels:'smart',edgeLabels:false}
export default function Workspace({data,index,edgeIndex,layouts,structuralSets,view,setView,anchor,setAnchor,selection,setSelection,filters,setFilters,focusNode}){
 const [left,setLeft]=useState(()=>window.innerWidth>900),[right,setRight]=useState(()=>window.innerWidth>900),[display,setDisplay]=useState(defaultDisplay),[query,setQuery]=useState(''),[searchOpen,setSearchOpen]=useState(false),[hops,setHops]=useState(1),[structScope,setStructScope]=useState('largest'),[zoom,setZoom]=useState(1)
 const ref=useRef(null),filtered=useMemo(()=>filterGraph(data,filters),[data,filters]),graph=useMemo(()=>scopeGraph(filtered,view,anchor,hops,structuralSets,structScope),[filtered,view,anchor,hops,structuralSets,structScope]),found=useMemo(()=>searchEntities(data,query),[data,query])
 const isGraph=['macro','meso','structural','micro'].includes(view)
 const select=s=>{setSelection(s);if(s){setRight(true);if(window.innerWidth<=900)setLeft(false)}}
 const focus=id=>{focusNode(id);setRight(true);if(window.innerWidth<=900)setLeft(false)}
 const choose=id=>{setQuery('');setSearchOpen(false);if(!filtered.nodes.some(n=>n.id===id))setFilters(initialFilters(data));focus(id)}
 useEffect(()=>{if(selection)setRight(true)},[selection])
 const reset=()=>{setFilters(initialFilters(data));setDisplay(defaultDisplay);setSelection(null)}
 const isolate=c=>{setFilters(f=>({...f,clusters:[c]}));setView('meso');setSelection(null)}
 const switchView=v=>{setView(v);if(v==='micro'&&!anchor)setAnchor(selection?.kind==='node'?selection.id:'web')}
 return <section className="workspace">
 <div className="workspace-heading"><div><div className="eyebrow">Research atlas</div><h1>Explore the network</h1><p>Christian right & adjacent religious-political networks</p></div><div className="header-counts"><div><strong>{data.nodes.length}</strong><span>Entities</span></div><div><strong>{data.edges.length}</strong><span>Records</span></div><div><strong>{Object.keys(data.sources).length}</strong><span>Sources</span></div></div></div>
 <div className="view-nav" role="tablist" aria-label="Graph perspectives">{VIEWS.map(v=>{const I=icons[v.icon];return <button key={v.id} role="tab" aria-selected={view===v.id} onClick={()=>switchView(v.id)} className={view===v.id?'view-tab active':'view-tab'} title={v.subtitle}><I size={18}/><div><strong>{v.label}</strong><small>{v.subtitle}</small></div></button>})}</div>
 <div className="workspace-toolbar">
 <button className={'secondary-button '+(left?'toggled':'')} aria-expanded={left} onClick={()=>{setLeft(x=>!x);if(window.innerWidth<=900)setRight(false)}}><SlidersHorizontal size={16}/> Controls</button>
 <div className="search-wrap"><div className="search-field"><Search size={17}/><input aria-label="Find an entity" placeholder="Search entities…" value={query} onFocus={()=>setSearchOpen(true)} onChange={e=>{setQuery(e.target.value);setSearchOpen(true)}} onKeyDown={e=>{if(e.key==='Escape')setSearchOpen(false);if(e.key==='Enter'&&found.length)choose(found[0].id)}}/>{query&&<IconButton icon={X} label="Clear search" onClick={()=>setQuery('')}/>}</div>{searchOpen&&query.trim()&&<><div className="search-dismiss" onClick={()=>setSearchOpen(false)}/><div className="search-results">{found.length?found.map(n=><button key={n.id} onClick={()=>choose(n.id)}><Dot color={COLORS[n.cluster]}/><div><strong>{n.label}</strong><small>{n.kind} · {n.cluster}</small></div><Focus size={15}/></button>):<p>No matching entities.</p>}</div></>}</div>
 {view==='micro'&&<div className="micro-settings"><span className="anchor-name" title={index[anchor]?.label}>{index[anchor]?.label||'Select an entity'}</span><select aria-label="Ego radius" value={hops} onChange={e=>setHops(Number(e.target.value))}><option value="1">1 hop</option><option value="2">2 hops</option></select></div>}
 {view==='structural'&&<select aria-label="Structural component" value={structScope} onChange={e=>setStructScope(e.target.value)}><option value="largest">Largest component</option><option value="connected">All non-isolates</option><option value="all">All entities</option></select>}
 <div className="toolbar-spacer"/><span className="visible-count"><b>{graph.nodes.length}</b> entities · <b>{graph.edges.length}</b> records</span><button className={'secondary-button '+(right?'toggled':'')} aria-expanded={right} onClick={()=>{setRight(x=>!x);if(window.innerWidth<=900)setLeft(false)}}><PanelRight size={16}/> Evidence</button>
 </div>
 <div className={'workspace-grid '+(left?'with-controls ':'')+(right?'with-evidence':'')}>
 {left&&<Filters data={data} filters={filters} setFilters={setFilters} display={display} setDisplay={setDisplay} reset={reset} close={()=>setLeft(false)}/>}
 <main className="graph-panel" aria-label="Network visualization"><div className="graph-caption"><div><strong>{VIEWS.find(v=>v.id===view)?.subtitle}</strong><p>{VIEW_INFO[view]}</p></div>{selection&&<button className="text-button" onClick={()=>setSelection(null)}>Clear selection</button>}</div>
 <div className="graph-stage">{isGraph?<>{graph.nodes.length?<GraphCanvas key={view} ref={ref} {...{graph,data,index,layouts,view,anchor,display,selection}} onSelect={select} onZoom={setZoom}/>:<Empty label="No entities match the current view" detail="Try changing the scope, filters, or ego anchor." action={<button className="secondary-button" onClick={reset}>Reset filters</button>}/>}<div className="graph-tools"><IconButton icon={Plus} label="Zoom in" onClick={()=>ref.current?.zoom(1.25)}/><IconButton icon={Minus} label="Zoom out" onClick={()=>ref.current?.zoom(.8)}/><IconButton icon={Maximize} label="Fit graph to view" onClick={()=>ref.current?.fit()}/><IconButton icon={Download} label="Download graph as PNG" onClick={()=>ref.current?.export()}/><small>{Math.round(zoom*100)}%</small></div></>:<AlternativeViews {...{data,graph,index,view}} onSelect={select}/>}</div>
 <div className="graph-footer"><span><Info size={13}/> {view==='macro'?'Size = entities · bridges = records':isGraph?'Scroll to zoom · drag to pan · select to inspect':'Select marks to inspect underlying data'}</span><details className="legend"><summary>Legend</summary><div className="legend-popover"><h3>Relationship layers</h3>{Object.entries(data.ontology.layers).map(([k,v])=><div key={k}><Dot color={v.color}/>{k}</div>)}<h3>Evidence encoding</h3><div>Solid · documented</div><div>Dashed · announced or negative</div><div>Dotted · contextual / provisional</div><h3>Node shapes</h3><div>Circle person · rounded rectangle organization</div><div>Diamond event · rectangle publication</div><div>Triangle movement · hexagon concept</div></div></details></div>
 </main>
 {right&&<Evidence {...{selection,data,index,edgeIndex,graph}} onSelect={select} onFocus={focus} onClose={()=>setRight(false)} onFilterCluster={isolate}/>}
 </div>
 </section>
}
