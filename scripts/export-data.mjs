import {readFileSync,writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'

const directory=fileURLToPath(new URL('../public/data/',import.meta.url))
const readAtlas=()=>JSON.parse(readFileSync(resolve(directory,'atlas.json'),'utf8'))
const nodeFields=['id','label','kind','cluster','description','degree','betweenness','eigenvector','community','participation','constraint','external_share','sources','attributes','attribute_sources','topic_profile','x','y']
const edgeFields=['id','source','target','layer','relation','predicate_id','description','sources','sign','status','directed','weight_class','evidence_basis']
const sourceFields=['source_id','title','url']
function csv(rows,fields){
 const encode=value=>{
  const text=value==null?'':typeof value==='object'?JSON.stringify(value):String(value)
  return /[",\r\n]/.test(text)?'"'+text.replaceAll('"','""')+'"':text
 }
 return '\uFEFF'+[fields.join(','),...rows.map(row=>fields.map(key=>encode(row[key])).join(','))].join('\r\n')+'\r\n'
}
const xml=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&apos;')
function graphml(data){
 const nodeKeys=nodeFields.filter(k=>k!=='id'),edgeKeys=edgeFields.filter(k=>!['id','source','target','directed'].includes(k))
 const type=k=>['degree','community','sign'].includes(k)?'int':['betweenness','eigenvector','participation','constraint','external_share','x','y'].includes(k)?'double':'string'
 const key=(prefix,kind,k)=>`  <key id="${prefix}_${k}" for="${kind}" attr.name="${k}" attr.type="${type(k)}"/>`
 const fields=(prefix,keys,obj)=>keys.filter(k=>obj[k]!=null).map(k=>`      <data key="${prefix}_${k}">${xml(typeof obj[k]==='object'?JSON.stringify(obj[k]):obj[k])}</data>`)
 return ['<?xml version="1.0" encoding="UTF-8"?>','<graphml xmlns="http://graphml.graphdrawing.org/xmlns">',
  ...nodeKeys.map(k=>key('n','node',k)),...edgeKeys.map(k=>key('e','edge',k)),
  '  <graph id="atlas" edgedefault="undirected">',
  ...data.nodes.flatMap(n=>[`    <node id="${xml(n.id)}">`,...fields('n',nodeKeys,n),'    </node>']),
  ...data.edges.flatMap(e=>[`    <edge id="${xml(e.id)}" source="${xml(e.source)}" target="${xml(e.target)}" directed="${e.directed}">`,...fields('e',edgeKeys,e),'    </edge>']),
  '  </graph>','</graphml>',''].join('\n')
}
export function buildExports(data){
 return {
  'ontology.json':JSON.stringify(data.ontology,null,2)+'\n',
  'nodes.csv':csv(data.nodes,nodeFields),
  'edges.csv':csv(data.edges,edgeFields),
  'sources.csv':csv(Object.entries(data.sources).map(([source_id,[title,url]])=>({source_id,title,url})),sourceFields),
  'atlas.graphml':graphml(data)
 }
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 for(const [name,contents] of Object.entries(buildExports(readAtlas())))writeFileSync(resolve(directory,name),contents)
 console.log('Generated synchronized ontology, CSV and GraphML exports.')
}
