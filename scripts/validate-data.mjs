import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {buildExports} from './export-data.mjs'
const read=name=>JSON.parse(readFileSync('public/data/'+name,'utf8'))
const d=read('atlas.json'),layouts=read('layouts.json'),sets=read('structural-sets.json')
const ids=new Set(d.nodes.map(n=>n.id)),edges=new Set(d.edges.map(e=>e.id))
assert.equal(ids.size,d.nodes.length);assert.equal(edges.size,d.edges.length)
assert.equal(d.nodes.length,d.metrics.nodes);assert.equal(d.edges.length,d.metrics.edges)
for(const n of d.nodes){
 assert.ok(n.id&&n.label&&d.ontology.node_types[n.kind])
 for(const s of [...n.sources,...Object.values(n.attribute_sources||{}).flat()])assert.ok(d.sources[s],n.id+' missing '+s)
 for(const k of ['clustered','topology'])assert.ok(Array.isArray(layouts[k][n.id])&&layouts[k][n.id].every(Number.isFinite),n.id+' '+k)
}
for(const e of d.edges){
 assert.ok(ids.has(e.source)&&ids.has(e.target),e.id)
 assert.ok(d.ontology.layers[e.layer]&&d.ontology.predicates[e.predicate_id],e.id)
 assert.ok([-1,0,1].includes(e.sign));assert.equal(typeof e.directed,'boolean')
 for(const s of e.sources)assert.ok(d.sources[s],e.id+' missing '+s)
}
for(const [status,count] of Object.entries(d.metrics.status))assert.equal(d.edges.filter(e=>e.status===status).length,count,status)
for(const [id,p] of Object.entries(d.ontology.predicates))assert.equal(d.edges.filter(e=>e.predicate_id===id).length,p.count,id)
for(const id of [...sets.largest,...sets.connected])assert.ok(ids.has(id))
assert.equal(sets.largest.length,d.metrics.largest_component)
assert.equal(sets.connected.length,d.metrics.nodes-d.metrics.analysis_isolates)
for(const record of d.advanced.title_embedding.records)assert.ok(d.sources[record.source],record.source)
const exports=buildExports(d)
for(const [name,contents] of Object.entries(exports))assert.equal(readFileSync('public/data/'+name,'utf8'),contents,name+' is out of sync; run npm run export:data')
assert.deepEqual(readdirSync('public/data').sort(),['atlas.json','layouts.json','structural-sets.json','research-notes.md',...Object.keys(exports)].sort())
console.log('Validated '+ids.size+' entities, '+edges.size+' records and '+Object.keys(d.sources).length+' sources; all exports match the canonical dataset.')
