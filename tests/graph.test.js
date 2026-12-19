import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {initialFilters,filterGraph,scopeGraph,indexData,aggregate,buildWeightedPairs,calculateMixing,radialPositions} from '../src/lib/graph.js'
const d=JSON.parse(readFileSync('public/data/atlas.json')),sets=JSON.parse(readFileSync('public/data/structural-sets.json')),index=indexData(d)
test('unfiltered graph preserves every record and entity',()=>{const g=filterGraph(d,initialFilters(d));assert.equal(g.nodes.length,603);assert.equal(g.edges.length,982)})
test('evidence-status filters preserve exactly the matching records',()=>{for(const status of initialFilters(d).statuses){const g=filterGraph(d,{...initialFilters(d),statuses:[status]});assert.equal(g.edges.length,d.metrics.status[status]);assert.ok(g.edges.every(e=>e.status===status))}})
test('one-hop ego contains only anchor and direct neighbors',()=>{const g=scopeGraph(filterGraph(d,initialFilters(d)),'micro','web',1,sets,'all');const neighbors=new Set(['web',...d.edges.flatMap(e=>e.source==='web'?[e.target]:e.target==='web'?[e.source]:[])]);assert.deepEqual(new Set(g.nodes.map(n=>n.id)),neighbors);assert.equal(Object.keys(radialPositions(g,'web')).length,g.nodes.length)})
test('largest component contains 480 nodes',()=>assert.equal(scopeGraph(filterGraph(d,initialFilters(d)),'structural','web',1,sets,'largest').nodes.length,480))
test('aggregate counts conserve records',()=>assert.equal(aggregate(filterGraph(d,initialFilters(d)),index).pairs.reduce((s,p)=>s+p.edges.length,0),982))
test('baseline pairs match structural dyads',()=>assert.equal(buildWeightedPairs(d).pairs.length,734))
test('weighted mixing on same-category ties has r=1',()=>{const pairs=[{a:'a',b:'b',w:2},{a:'c',b:'d',w:1}],idx={a:{attributes:{x:'a'}},b:{attributes:{x:'a'}},c:{attributes:{x:'b'}},d:{attributes:{x:'b'}}};assert.equal(calculateMixing(pairs,idx,'x').r,1)})
test('all zero weights produce no dyads',()=>assert.equal(buildWeightedPairs(d,{}).pairs.length,0))
test('projection has more person dyads than direct ties',()=>assert.ok(buildWeightedPairs(d,undefined,'base','people').pairs.length>buildWeightedPairs(d,undefined,'base','direct').pairs.length))
