import React from 'react'
import { ChevronDown, ArrowUpRight, CircleHelp, Download, X } from 'lucide-react'
import { COLORS, fmt } from '../lib/constants'
import {asset} from '../lib/data'

export function IconButton({icon:Icon,label,onClick,active,disabled,className='',...rest}){
 return <button className={`icon-button ${active?'active':''} ${className}`} onClick={onClick} title={label} aria-label={label} disabled={disabled} {...rest}><Icon size={17} strokeWidth={1.8}/></button>
}
export function Badge({children,tone='',color}){return <span className={`badge ${tone}`} style={color?{'--badge-color':color}:undefined}>{children}</span>}
export function StatusBadge({status}){return <Badge tone={status.toLowerCase()}>{status}</Badge>}
export function Dot({color}){return <span className="color-dot" style={{background:color}}/>}
export function PanelSection({title,children,defaultOpen=false,count}){
 return <details className="filter-section" open={defaultOpen||undefined}><summary>{title}{count!=null&&<span className="muted mini">{count}</span>}<ChevronDown size={15}/></summary><div className="filter-body">{children}</div></details>
}
export function ChoiceList({options,selected,onChange,colorMap={},label}){
 const values=options.map(o=>typeof o==='object'?o.value:o)
 const toggle=v=>onChange(selected.includes(v)?selected.filter(x=>x!==v):[...selected,v])
 return <div className="choice-list" aria-label={label}><div className="choice-actions"><button className="text-button" onClick={()=>onChange(values)}>All</button><span>·</span><button className="text-button" onClick={()=>onChange([])}>None</button></div>
 {options.map(o=>{const v=typeof o==='object'?o.value:o,l=typeof o==='object'?o.label:o;return <label className="check-row" key={v}><input type="checkbox" checked={selected.includes(v)} onChange={()=>toggle(v)}/>{colorMap[v]&&<Dot color={colorMap[v]}/>}<span>{l}</span></label>})}</div>
}
export function Stat({label,value,detail,accent}){return <div className={`stat ${accent?'accent-stat':''}`}><span>{label}</span><strong>{value}</strong>{detail&&<small>{detail}</small>}</div>}
export function SourceList({ids=[],data,limit=Infinity}){return ids.length?<div className="sources-list">{ids.slice(0,limit).map(id=>{let x=data.sources[id];return x&&<a className="source-link" key={id} href={x[1]} target="_blank" rel="noopener noreferrer"><div><strong>{x[0]}</strong><small>{safeDomain(x[1])}</small></div><ArrowUpRight size={15}/></a>})}</div>:<p className="muted">No direct source recorded. Inspect incident relationships for evidence.</p>}
function safeDomain(url){try{return new URL(url).hostname.replace(/^www\./,'')}catch{return url}}
export function Empty({label,detail,action}){return <div className="empty-state"><CircleHelp size={28}/><strong>{label}</strong>{detail&&<p>{detail}</p>}{action}</div>}
export function DownloadLink({file,children}){return <a className="secondary-button download-link" href={asset('data/'+file)} download><Download size={15}/>{children}</a>}
export function PageHeader({eyebrow,title,subtitle,actions}){return <header className="page-header"><div>{eyebrow&&<div className="eyebrow">{eyebrow}</div>}<h1>{title}</h1><p>{subtitle}</p></div>{actions&&<div className="page-actions">{actions}</div>}</header>}
export function Table({headers,children,compact=false}){return <div className="table-wrap"><table className={compact?'compact':''}><thead><tr>{headers.map((h,i)=><th key={i}>{h}</th>)}</tr></thead><tbody>{children}</tbody></table></div>}
