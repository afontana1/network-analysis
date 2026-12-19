import React,{useRef,useEffect,useMemo,useImperativeHandle,forwardRef} from 'react'
import cytoscape from 'cytoscape'
import { aggregate,radialPositions,getNodeColor,nodeSize } from '../lib/graph'
import { COLORS,KIND_SHAPES } from '../lib/constants'

const style=[
 {selector:'node',style:{'shape':'data(shape)','background-color':'data(color)','width':'data(size)','height':'data(height)','border-color':'#fff','border-width':1.6,'label':'data(label)','text-wrap':'wrap','text-max-width':126,'text-valign':'bottom','text-halign':'center','text-margin-y':5,'font-family':'Inter, system-ui, sans-serif','font-size':12,'font-weight':500,'color':'#26364d','text-outline-color':'#fbfcfd','text-outline-width':2,'min-zoomed-font-size':7,'z-index':2}},
 {selector:'node.macro',style:{'label':'data(label)','font-size':20,'font-weight':650,'text-max-width':198,'min-zoomed-font-size':0,'text-margin-y':8}},
 {selector:'node.group',style:{'shape':'round-rectangle','background-color':'data(color)','background-opacity':.07,'border-color':'data(color)','border-opacity':.28,'border-width':1.5,'padding':26,'label':'data(label)','text-valign':'top','text-halign':'center','text-margin-y':-8,'font-size':19,'font-weight':650,'min-zoomed-font-size':0,'z-compound-depth':'bottom'}},
 {selector:'edge',style:{'width':'data(width)','line-color':'data(color)','target-arrow-color':'data(color)','target-arrow-shape':'data(arrow)','curve-style':'bezier','control-point-step-size':24,'line-style':'data(pattern)','opacity':.55,'arrow-scale':.85,'label':'','font-size':10,'text-background-opacity':.96,'text-background-color':'#fff','text-background-padding':3,'text-rotation':'autorotate','color':'#30415a','text-wrap':'wrap','text-max-width':130}},
 {selector:'edge.macro',style:{'opacity':.53,'curve-style':'bezier','text-rotation':'none'}},
 {selector:'edge.showLabel',style:{'label':'data(label)','text-background-opacity':.93}},
 {selector:'.dim',style:{'opacity':.12}},
 {selector:'node.highlight',style:{'border-width':3,'border-color':'#24344d','opacity':1,'label':'data(fullLabel)'}},
 {selector:'edge.highlight',style:{'opacity':1,'width':3.1,'label':'data(label)','z-index':10}},
 {selector:'node.selected',style:{'border-color':'#b46d34','border-width':4,'overlay-opacity':.10,'overlay-color':'#c28148','overlay-padding':7,'label':'data(fullLabel)','opacity':1}},
 {selector:'edge.selected',style:{'width':4.5,'opacity':1,'label':'data(label)','z-index':20}},
]
export default forwardRef(function GraphCanvas({graph,data,index,layouts,view,anchor,display,selection,onSelect,onReady,onZoom},ref){
 const container=useRef(null),cyRef=useRef(null),callbacks=useRef({onSelect,onReady,onZoom}),lastKey=useRef('')
 callbacks.current={onSelect,onReady,onZoom}
 const model=useMemo(()=>{
  let elements=[]
  if(view==='macro'){
   const {groups,pairs}=aggregate(graph,index)
   for(const [c,ns] of groups){
    const [x,y]=layouts.macro[c]||[0,0],sz=44+Math.sqrt(ns.length)*7.2
    elements.push({data:{id:'milieu:'+c,label:c+'\n'+ns.length+' entities',fullLabel:c+'\n'+ns.length+' entities',kind:'cluster',cluster:c,color:COLORS[c],size:sz,height:sz,shape:'ellipse'},position:{x:x*1.13,y:y*1.02},classes:'macro'})
   }
   for(const {a,b,edges} of pairs)if(a!==b){
    const layers=[...new Set(edges.map(e=>e.layer))],color=layers.length===1?data.ontology.layers[layers[0]].color:'#91a0b5'
    elements.push({data:{id:'bridge:'+JSON.stringify([a,b]),source:'milieu:'+a,target:'milieu:'+b,kind:'bridge',label:edges.length+' records',ids:edges.map(e=>e.id),a,b,color,width:Math.min(9,1.4+Math.sqrt(edges.length)*1.4),arrow:'none',pattern:'solid'},classes:'macro'})
   }
  }else{
   const groups=view==='meso'
   const radial=view==='micro'?radialPositions(graph,anchor):null
   if(groups)for(const c of [...new Set(graph.nodes.map(n=>n.cluster))])elements.push({data:{id:'group:'+c,kind:'cluster',cluster:c,label:c,fullLabel:c,color:COLORS[c],size:1,height:1,shape:'round-rectangle'},classes:'group',grabbable:false})
   for(const n of graph.nodes){
    const size=nodeSize(n,display.sizeBy),raw=layouts[view==='structural'?'topology':'clustered'][n.id]||[n.x,n.y]
    const position=radial?.[n.id]||{x:raw[0],y:raw[1]}
    const label=display.labels==='all'||(display.labels==='smart'&&(n.degree>=6||view==='micro'))?n.label:''
    elements.push({data:{id:n.id,kind:'entity',...(groups?{parent:'group:'+n.cluster}:{}),label,fullLabel:n.label,shape:KIND_SHAPES[n.kind]||'ellipse',color:getNodeColor(n,display.colorBy),size:n.kind==='Publication'?size*1.2:size,height:n.kind==='Publication'?size*.72:size},position})
   }
   for(const e of graph.edges)elements.push({data:{id:e.id,source:e.source,target:e.target,kind:'edge',label:e.relation,color:data.ontology.layers[e.layer].color,width:1.55,pattern:e.sign===-1||e.status==='Announced'?'dashed':e.status==='Documented'?'solid':'dotted',arrow:e.directed?'triangle':'none'},classes:display.edgeLabels?'showLabel':''})
  }
  return elements
 },[graph,index,data,layouts,view,anchor,display])
 useEffect(()=>{
  const cy=cytoscape({container:container.current,elements:[],style,minZoom:.025,maxZoom:5,wheelSensitivity:.17,boxSelectionEnabled:false,autounselectify:true,layout:{name:'preset'},textureOnViewport:false})
  cyRef.current=cy
  cy.on('tap','node',e=>{const n=e.target.data();callbacks.current.onSelect(n.kind==='cluster'?{kind:'cluster',cluster:n.cluster}:{kind:'node',id:n.id})})
  cy.on('tap','edge',e=>{const n=e.target.data();callbacks.current.onSelect(n.kind==='bridge'?{kind:'records',ids:n.ids,title:n.a+' ↔ '+n.b}:{kind:'edge',id:n.id})})
  cy.on('tap',e=>{if(e.target===cy)callbacks.current.onSelect(null)})
  cy.on('zoom',()=>callbacks.current.onZoom?.(cy.zoom()))
  const observer=new ResizeObserver(()=>{cy.resize()});observer.observe(container.current)
  callbacks.current.onReady?.()
  return()=>{observer.disconnect();cy.destroy();cyRef.current=null}
 },[])
 useEffect(()=>{
  const cy=cyRef.current;if(!cy)return
  const key=view+'|'+model.map(n=>n.data.id).join('|')
  if(key!==lastKey.current||view==='micro'){
   cy.batch(()=>{cy.elements().remove();cy.add(model)})
   lastKey.current=key
   if(cy.elements().length)cy.fit(cy.elements(),view==='macro'?40:32)
  }else cy.batch(()=>{for(const item of model){const el=cy.getElementById(item.data.id);el.data(item.data);el.classes(item.classes||'')}})
 },[model,view])
 useEffect(()=>{
  const cy=cyRef.current;if(!cy)return
  cy.batch(()=>{
   cy.elements().removeClass('dim highlight selected')
   if(!selection)return
   let target
   if(selection.kind==='node')target=cy.getElementById(selection.id)
   else if(selection.kind==='edge')target=cy.getElementById(selection.id)
   else if(selection.kind==='cluster')target=cy.getElementById((view==='macro'?'milieu:':'group:')+selection.cluster)
   else if(selection.kind==='records'){
    const ids=new Set(selection.ids)
    target=cy.edges().filter(e=>ids.has(e.id())||e.data('ids')?.some(x=>ids.has(x)))
   }
   if(target?.length){cy.elements().not('.group').addClass('dim');target.removeClass('dim').addClass('selected');const related=target.isNode?.()?target.closedNeighborhood():target.connectedNodes();related.removeClass('dim').addClass('highlight')}
  })
 },[selection,model,view])
 useImperativeHandle(ref,()=>({
  fit(){const cy=cyRef.current;if(cy?.elements().length){cy.resize();cy.fit(cy.elements(),35)}},
  zoom(f){const cy=cyRef.current;if(cy)cy.zoom({level:Math.max(cy.minZoom(),Math.min(cy.maxZoom(),cy.zoom()*f)),renderedPosition:{x:cy.width()/2,y:cy.height()/2}})},
  export(){const cy=cyRef.current;if(!cy?.elements().length)return;const a=document.createElement('a');a.href=cy.png({output:'base64uri',bg:'#fbfcfd',scale:2,full:true});a.download='atlas-'+view+'.png';a.click()}
 }),[view])
 return <div className="cy-container" ref={container} aria-label={view+' interactive network graph'}/>
})
