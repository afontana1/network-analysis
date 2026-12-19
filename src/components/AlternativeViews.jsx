import React,{useMemo,useState,useRef} from 'react'
import {chord,ribbon,arc,scaleBand} from 'd3'
import {aggregate,downloadText} from '../lib/graph'
import {COLORS,ATTRIBUTES} from '../lib/constants'
import {Empty,Dot} from './ui'
import {Download} from 'lucide-react'

const selectRecords=(onSelect,edges,title)=>onSelect({kind:'records',ids:edges.map(e=>e.id),title})
function Matrix({graph,index,onSelect}){
 const [mode,setMode]=useState('milieu')
 const {groups,pairs}=useMemo(()=>aggregate(graph,index,mode==='milieu'?n=>n.cluster:n=>n.id),[graph,index,mode])
 const keys=[...groups.keys()].sort((a,b)=>mode==='milieu'?a.localeCompare(b):index[a].cluster.localeCompare(index[b].cluster)||index[a].label.localeCompare(index[b].label))
 const cell=mode==='milieu'?Math.max(19,Math.min(30,560/keys.length)):16,offset=mode==='milieu'?222:158,size=offset+keys.length*cell+12
 const ix=Object.fromEntries(keys.map((k,i)=>[k,i])),min=Math.max(1,...pairs.map(p=>p.edges.length))
 const name=k=>mode==='milieu'?k:index[k].label
 return <div className="alt-content"><div className="alt-toolbar"><label>Rows and columns <select value={mode} onChange={e=>setMode(e.target.value)}><option value="milieu">Research milieus</option><option value="entity">Individual entities</option></select></label><span className="muted">{keys.length} × {keys.length} · darker = more records</span></div><div className="matrix-scroll"><svg width={size} height={size} aria-label="Adjacency matrix">
 <rect x={offset} y={offset} width={keys.length*cell} height={keys.length*cell} fill="#eff3f5"/>
 {keys.map((k,i)=><g key={k}><text x={offset-7} y={offset+i*cell+cell*.69} textAnchor="end" fontSize={mode==='milieu'?10:9} fill="#526174">{name(k).length>35?name(k).slice(0,32)+'…':name(k)}<title>{name(k)}</title></text><text transform={`translate(${offset+i*cell+cell*.65},${offset-8}) rotate(-65)`} fontSize={mode==='milieu'?10:9} fill="#526174">{name(k).slice(0,35)}<title>{name(k)}</title></text></g>)}
 {pairs.flatMap(({a,b,edges})=>[[a,b],...(a===b?[]:[[b,a]])].map(([x,y])=><rect key={x+'|'+y} x={offset+ix[x]*cell+.7} y={offset+ix[y]*cell+.7} width={cell-1.4} height={cell-1.4} fill="#235e71" fillOpacity={.27+.73*Math.sqrt(edges.length/min)} className="chart-click" role="button" tabIndex={mode==='milieu'?0:-1} onClick={()=>selectRecords(onSelect,edges,name(x)+' ↔ '+name(y))} onKeyDown={e=>e.key==='Enter'&&selectRecords(onSelect,edges,name(x)+' ↔ '+name(y))}><title>{name(x)} ↔ {name(y)}: {edges.length} records</title></rect>))}
 </svg></div></div>
}
function Chord({graph,index,onSelect}){
 const {groups,pairs}=useMemo(()=>aggregate(graph,index),[graph,index]),keys=[...groups.keys()].sort(),ix=Object.fromEntries(keys.map((k,i)=>[k,i]))
 const matrix=keys.map(()=>keys.map(()=>0)),lookup=new Map()
 pairs.forEach(p=>{if(p.a===p.b)return;matrix[ix[p.a]][ix[p.b]]=matrix[ix[p.b]][ix[p.a]]=p.edges.length;lookup.set([p.a,p.b].sort().join('|'),p.edges)})
 if(!pairs.some(p=>p.a!==p.b))return <Empty label="No cross-milieu records" detail="Adjust the filters to restore bridges."/>
 const chords=chord().padAngle(.035).sortSubgroups((a,b)=>b-a)(matrix),ring=arc().innerRadius(220).outerRadius(238),link=ribbon().radius(218)
 return <div className="chord-wrap"><svg viewBox="-355 -300 710 600" aria-label="Inter-milieu chord diagram">
 {chords.map((c,i)=>{const a=keys[c.source.index],b=keys[c.target.index];return <path key={i} d={link(c)} fill={COLORS[a]} fillOpacity=".47" stroke={COLORS[b]} strokeOpacity=".6" className="chart-click" onClick={()=>selectRecords(onSelect,lookup.get([a,b].sort().join('|'))||[],a+' ↔ '+b)}><title>{a} ↔ {b}: {c.source.value} records</title></path>})}
 {chords.groups.map(g=>{const k=keys[g.index],angle=(g.startAngle+g.endAngle)/2;return <g key={k}><path d={ring(g)} fill={COLORS[k]} className="chart-click" onClick={()=>onSelect({kind:'cluster',cluster:k})}><title>{k}</title></path><text transform={`rotate(${angle*180/Math.PI-90}) translate(247) ${angle>Math.PI?'rotate(180)':''}`} textAnchor={angle>Math.PI?'end':'start'} fontSize="10" fill="#33475b">{k.length>24?k.slice(0,22)+'…':k}<title>{k}</title></text></g>})}
 </svg><div className="chart-legend">{keys.map(k=><button key={k} className="legend-item" onClick={()=>onSelect({kind:'cluster',cluster:k})}><Dot color={COLORS[k]}/>{k}</button>)}</div></div>
}
function Alluvial({graph,onSelect}){
 const [attribute,setAttribute]=useState('entity_type')
 const model=useMemo(()=>{
  const left=new Map(),right=new Map(),flows=new Map()
  for(const n of graph.nodes){const a=n.cluster,b=n.attributes?.[attribute]||'Unknown';left.set(a,(left.get(a)||0)+1);right.set(b,(right.get(b)||0)+1);const k=JSON.stringify([a,b]);if(!flows.has(k))flows.set(k,{a,b,ids:[]});flows.get(k).ids.push(n.id)}
  const height=Math.max(520,Math.max(left.size,right.size)*26+40),gap=7,total=graph.nodes.length,scale=Math.min((height-40-(left.size-1)*gap)/Math.max(1,total),(height-40-(right.size-1)*gap)/Math.max(1,total))
  function place(map){let y=20;return new Map([...map].sort((a,b)=>a[0].localeCompare(b[0])).map(([k,n])=>{const v={y,h:n*scale,offset:0,n};y+=v.h+gap;return [k,v]}))}
  const l=place(left),r=place(right),ps=[...flows.values()].sort((a,b)=>a.a.localeCompare(b.a)||a.b.localeCompare(b.b)).map(p=>{const a=l.get(p.a),b=r.get(p.b),h=p.ids.length*scale,y=a.y+a.offset,z=b.y+b.offset;a.offset+=h;b.offset+=h;return {...p,h,y,z}})
  return {l,r,ps,height}
 },[graph,attribute])
 return <div className="alt-content"><div className="alt-toolbar"><label>Compare milieu with <select value={attribute} onChange={e=>setAttribute(e.target.value)}>{ATTRIBUTES.filter(x=>x[0]!=='research_milieu').map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label><span className="muted">{graph.nodes.length} entities</span></div><div className="alluvial-scroll"><svg viewBox={`0 0 920 ${model.height+10}`} aria-label="Entity attribute alluvial diagram">
 {model.ps.map(({a,b,ids,y,z,h})=><path key={a+b} d={`M235,${y} C430,${y} 480,${z} 685,${z} L685,${z+h} C480,${z+h} 430,${y+h} 235,${y+h} Z`} fill={COLORS[a]} opacity=".42" className="chart-click" onClick={()=>onSelect({kind:'entities',ids,title:a+' · '+b})}><title>{a} → {b}: {ids.length} entities</title></path>)}
 {[...model.l].map(([k,v])=><g key={k}><rect x="222" y={v.y} height={Math.max(2,v.h)} width="13" fill={COLORS[k]} className="chart-click" onClick={()=>onSelect({kind:'cluster',cluster:k})}/><text x="216" y={v.y+v.h/2+3} textAnchor="end" fontSize="10">{k.length>33?k.slice(0,31)+'…':k}<title>{k}: {v.n}</title></text></g>)}
 {[...model.r].map(([k,v])=><g key={k}><rect x="685" y={v.y} height={Math.max(2,v.h)} width="13" fill="#547a8a" className="chart-click" onClick={()=>onSelect({kind:'entities',ids:graph.nodes.filter(n=>(n.attributes?.[attribute]||'Unknown')===k).map(n=>n.id),title:k})}/><text x="704" y={v.y+v.h/2+3} fontSize="10">{k.slice(0,33)}<title>{k}: {v.n}</title></text></g>)}
 </svg></div></div>
}
function Layers({graph,data,index,onSelect}){
 const keys=[...new Set(graph.nodes.map(n=>n.cluster))].sort(),positions=Object.fromEntries(keys.map((k,i)=>[k,[100+76*Math.cos(i*2*Math.PI/keys.length-Math.PI/2),100+76*Math.sin(i*2*Math.PI/keys.length-Math.PI/2)]]))
 return <div className="layer-grid">{Object.entries(data.ontology.layers).map(([layer,v])=>{const edges=graph.edges.filter(e=>e.layer===layer),{pairs}=aggregate({...graph,edges},index);return <div className="layer-card" key={layer}><div><strong><Dot color={v.color}/>{layer}</strong><span>{edges.length} records</span></div><svg viewBox="0 0 200 200" aria-label={layer+' relationships'}>
 {pairs.filter(p=>p.a!==p.b).map(({a,b,edges})=><line key={a+b} x1={positions[a][0]} y1={positions[a][1]} x2={positions[b][0]} y2={positions[b][1]} stroke={v.color} strokeOpacity=".55" strokeWidth={Math.min(7,1+Math.sqrt(edges.length))} className="chart-click" onClick={()=>selectRecords(onSelect,edges,layer+': '+a+' ↔ '+b)}><title>{a} ↔ {b}: {edges.length}</title></line>)}
 {keys.map(k=><circle key={k} cx={positions[k][0]} cy={positions[k][1]} r="5.5" fill={COLORS[k]} stroke="white" className="chart-click" onClick={()=>onSelect({kind:'cluster',cluster:k})}><title>{k}</title></circle>)}
 </svg><small>{v.definition}</small></div>})}</div>
}
export default function AlternativeViews(props){
 const ref=useRef(),Component={matrix:Matrix,chord:Chord,alluvial:Alluvial,layers:Layers}[props.view]
 const exportSVG=()=>{const svg=ref.current.querySelector('svg');if(svg){const clone=svg.cloneNode(true);clone.setAttribute('xmlns','http://www.w3.org/2000/svg');downloadText('atlas-'+props.view+'.svg',new XMLSerializer().serializeToString(clone),'image/svg+xml')}}
 return <div className="alternative-view" ref={ref}><div className="alt-export"><button className="secondary-button" onClick={exportSVG} title="Export first visible chart"><Download size={14}/> SVG</button></div>{props.graph.nodes.length?<Component {...props}/>:<Empty label="No entities match these filters"/>}</div>
}
