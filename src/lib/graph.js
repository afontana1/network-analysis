import { COLORS, STATUS, SCOPE_EXCLUDE, WEIGHTS, KIND_COLORS } from './constants.js'

export const indexData=data=>Object.fromEntries(data.nodes.map(n=>[n.id,n]))
export function initialFilters(data){
  return {layers:Object.keys(data.ontology.layers),statuses:[...STATUS],kinds:Object.keys(data.ontology.node_types),clusters:Object.keys(COLORS),signs:[-1,0,1],predicate:'all',connectedOnly:false,scope:'all'}
}
export function filterGraph(data,filters){
  const allowed=new Set(data.nodes.filter(n=>filters.kinds.includes(n.kind)&&filters.clusters.includes(n.cluster)&&(filters.scope!=='focused'||!SCOPE_EXCLUDE.includes(n.cluster))).map(n=>n.id))
  const edges=data.edges.filter(e=>allowed.has(e.source)&&allowed.has(e.target)&&filters.layers.includes(e.layer)&&filters.statuses.includes(e.status)&&filters.signs.includes(e.sign)&&(filters.predicate==='all'||filters.predicate===e.predicate_id))
  const incident=new Set(edges.flatMap(e=>[e.source,e.target]))
  return {nodes:data.nodes.filter(n=>allowed.has(n.id)&&(!filters.connectedOnly||incident.has(n.id))),edges}
}
export function scopeGraph(graph,view,anchor,hops,structuralSets,structScope){
  if(view==='micro'){
    if(!anchor)return {nodes:[],edges:[]}
    const available=new Set(graph.nodes.map(n=>n.id))
    if(!available.has(anchor))return {nodes:[],edges:[]}
    const ids=new Set([anchor])
    for(let h=0;h<hops;h++){const next=new Set(ids);for(const e of graph.edges){if(ids.has(e.source))next.add(e.target);if(ids.has(e.target))next.add(e.source)}for(const id of next)ids.add(id)}
    return {nodes:graph.nodes.filter(n=>ids.has(n.id)),edges:graph.edges.filter(e=>ids.has(e.source)&&ids.has(e.target))}
  }
  if(view==='structural'&&structScope!=='all'){
    const ids=new Set(structuralSets[structScope]||[])
    return {nodes:graph.nodes.filter(n=>ids.has(n.id)),edges:graph.edges.filter(e=>ids.has(e.source)&&ids.has(e.target))}
  }
  return graph
}
export function aggregate(graph,index,by=n=>n.cluster){
  const groups=new Map(),pairs=new Map()
  for(const n of graph.nodes){const k=by(n);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(n)}
  for(const e of graph.edges){
    const [a,b]=[by(index[e.source]),by(index[e.target])].sort(),k=JSON.stringify([a,b])
    if(!pairs.has(k))pairs.set(k,{a,b,edges:[]});pairs.get(k).edges.push(e)
  }
  return {groups,pairs:[...pairs.values()]}
}
export function radialPositions(graph,anchor){
  const direct=new Set(graph.edges.flatMap(e=>e.source===anchor?[e.target]:e.target===anchor?[e.source]:[]))
  const out={[anchor]:{x:0,y:0}},rings=[graph.nodes.filter(n=>direct.has(n.id)),graph.nodes.filter(n=>n.id!==anchor&&!direct.has(n.id))]
  let prev=0
  rings.forEach((ring,level)=>{
    ring.sort((a,b)=>a.cluster.localeCompare(b.cluster)||a.label.localeCompare(b.label))
    const radius=Math.max(level===0?210:prev+220,ring.length*104/(2*Math.PI));prev=radius
    ring.forEach((n,i)=>{const a=i*2*Math.PI/ring.length-Math.PI/2;out[n.id]={x:Math.cos(a)*radius,y:Math.sin(a)*radius}})
  })
  return out
}
export function getNodeColor(n,colorBy){
  if(colorBy==='community')return `hsl(${(n.community*137.508)%360}, 48%, 46%)`
  if(colorBy==='kind')return KIND_COLORS[n.kind]||'#8797a9'
  return COLORS[n.cluster]||'#8797a9'
}
export function nodeSize(n,sizeBy){
  if(sizeBy==='equal')return 30
  if(sizeBy==='degree')return 22+Math.min(40,Math.sqrt(n.degree||0)*4.5)
  if(sizeBy==='betweenness')return 22+Math.min(45,Math.sqrt(n.betweenness||0)*100)
  if(sizeBy==='eigenvector')return 22+Math.min(45,Math.sqrt(n.eigenvector||0)*70)
  return 22+Math.min(40,40*(n.participation||0))
}
export function buildWeightedPairs(data,weights=WEIGHTS,scope='base',view='structural'){
  const index=indexData(data),pairs=new Map(),affiliates={},edges=data.edges.filter(e=>(scope==='all'||e.status==='Documented'||(scope==='base'&&e.status==='Announced'))&&(view==='all'||!['Topic','Conflict'].includes(e.layer))&&(weights[e.weight_class]||0)>0)
  const put=(a,b,w)=>{if(a===b||!w)return;const [x,y]=[a,b].sort(),k=JSON.stringify([x,y]);if(!pairs.has(k))pairs.set(k,{a:x,b:y,w:0});pairs.get(k).w+=w}
  for(const e of edges){
    let a=index[e.source],b=index[e.target],w=weights[e.weight_class]
    if(view==='people'){
      if(a.kind==='Person'&&b.kind==='Person')put(a.id,b.id,w)
      else{
        if(b.kind==='Person')[a,b]=[b,a]
        if(a.kind==='Person'&&['Organization','Event','Publication'].includes(b.kind)){
          const o=affiliates[b.id]??=(Object.create(null));o[a.id]=(o[a.id]||0)+w
        }
      }
    }else if(view!=='direct'||(a.kind==='Person'&&b.kind==='Person'))put(a.id,b.id,w)
  }
  if(view==='people')for(const o of Object.values(affiliates)){
    const pp=Object.entries(o)
    for(let i=0;i<pp.length;i++)for(let j=i+1;j<pp.length;j++)put(pp[i][0],pp[j][0],Math.min(pp[i][1],pp[j][1])/Math.max(1,pp.length-1))
  }
  const list=[...pairs.values()],strength={},cross=new Map()
  for(const p of list){strength[p.a]=(strength[p.a]||0)+p.w;strength[p.b]=(strength[p.b]||0)+p.w
    const [a,b]=[index[p.a].cluster,index[p.b].cluster].sort();if(a!==b){const k=[a,b].join(' ↔ ');cross.set(k,(cross.get(k)||0)+p.w)}
  }
  return {pairs:list,records:edges.length,strength,cross:[...cross].sort((a,b)=>b[1]-a[1]),total:list.reduce((s,p)=>s+p.w,0)}
}
export function calculateMixing(pairs,index,attr){
  let total=0,same=0,eligible=0
  const marg={},matrix={}
  for(const p of pairs){
    const a=index[p.a]?.attributes?.[attr],b=index[p.b]?.attributes?.[attr]
    if(!a||!b||a==='Unknown'||b==='Unknown')continue
    eligible++;total+=2*p.w;marg[a]=(marg[a]||0)+p.w;marg[b]=(marg[b]||0)+p.w
    const put=(x,y)=>{matrix[x]??={};matrix[x][y]=(matrix[x][y]||0)+p.w}
    put(a,b);put(b,a);if(a===b)same+=2*p.w
  }
  const expected=total?Object.values(marg).reduce((s,v)=>s+(v/total)**2,0):null
  return {total,eligible,matrix,keys:Object.keys(marg).sort(),share:total?same/total:null,expected,r:total&&1-expected>1e-10?(same/total-expected)/(1-expected):null}
}
export function searchEntities(data,query,limit=12){
  const q=query.trim().toLowerCase();if(!q)return []
  return data.nodes.filter(n=>n.label.toLowerCase().includes(q)).sort((a,b)=>Number(!a.label.toLowerCase().startsWith(q))-Number(!b.label.toLowerCase().startsWith(q))||b.degree-a.degree||a.label.localeCompare(b.label)).slice(0,limit)
}
export function csvText(rows,columns){
  const escape=x=>'"'+String(x??'').replaceAll('"','""')+'"'
  return [columns.map(c=>escape(c)).join(','),...rows.map(r=>columns.map(c=>escape(typeof r[c]==='object'?JSON.stringify(r[c]):r[c])).join(','))].join('\r\n')
}
export function downloadText(filename,text,mime='application/json'){
 const url=URL.createObjectURL(new Blob([text],{type:mime}));const a=document.createElement('a');a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),1200)
}
