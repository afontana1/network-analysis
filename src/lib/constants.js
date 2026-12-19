export const VIEWS = [
  {id:'macro', label:'Macro', subtitle:'Milieu network', icon:'Network'},
  {id:'meso', label:'Meso', subtitle:'Grouped entities', icon:'Boxes'},
  {id:'structural', label:'Structural', subtitle:'Force layout', icon:'GitFork'},
  {id:'micro', label:'Micro', subtitle:'Ego network', icon:'Focus'},
  {id:'matrix', label:'Matrix', subtitle:'Adjacency', icon:'Grid3X3'},
  {id:'chord', label:'Chord', subtitle:'Inter-milieu ties', icon:'CircleDot'},
  {id:'alluvial', label:'Alluvial', subtitle:'Attribute flows', icon:'ChartNoAxesCombined'},
  {id:'layers', label:'Multiplex', subtitle:'Layer comparison', icon:'Layers'},
]
export const COLORS = {
  'Selective transatlantic Christian right':'#827378','Reformed institutions':'#aa784b','New Christian Right':'#b65043','Christian masculinity & communities':'#a38c3b','Reconstruction & theonomy':'#76614e','Cross-cutting concepts':'#6e8194','Populist political media':'#aa5c77','Electoral Christian right':'#456f9c','Catholic postliberalism & integralism':'#8265a9','National conservatism':'#3d898e','Seven Mountains & apostolic networks':'#955a9e','Deliverance & revival':'#c16f9e','International family advocacy':'#387f68','Brazilian evangelical politics':'#578852','Global charismatic missions':'#586bad','YWAM & Seven Spheres':'#148975','Strategic global missions':'#618eab','Territorial spiritual warfare':'#9b637e','Marketplace Christianity & BAM':'#689373'
}
export const KIND_SHAPES={Person:'ellipse',Organization:'round-rectangle',Event:'diamond',Publication:'rectangle',Movement:'triangle',Concept:'hexagon'}
export const KIND_COLORS={Person:'#365f9c',Organization:'#b67541',Event:'#8a6ea9',Publication:'#478978',Movement:'#ca7c56',Concept:'#748293'}
export const STATUS=['Documented','Announced','Contextual','Provisional']
export const SCOPE_EXCLUDE=['Global charismatic missions','Brazilian evangelical politics','International family advocacy']
export const WEIGHTS={Institutional:5,Collaboration:4,Communication:3,Event:2,Thematic:1,Political:3,Conflict:2}
export const ATTRIBUTES=[['research_milieu','Research milieu'],['entity_type','Entity type'],['public_activity_region','Public activity region'],['public_role','Public professional role'],['theological_discourse','Public theological discourse']]
export const VIEW_INFO={
  macro:'Nodes represent curated research milieus. Edges aggregate recorded cross-milieu ties; select one to see the underlying records.',
  meso:'Individual entities grouped by curated milieu. Pan, zoom, or select a node to inspect its records.',
  structural:'Seeded component force layout of the baseline structural graph. Filter controls change displayed evidence, not the stored layout.',
  micro:'One- or two-hop neighborhood of a chosen entity. Distance represents graph hops, not ideology.',
  matrix:'Each cell counts retained records between row and column entities or milieus. Click a cell to examine its evidence.',
  chord:'Ribbon width represents the number of inter-milieu records; click a ribbon to inspect the underlying relationships.',
  alluvial:'Attribute distributions for visible entities. Ribbons encode counts, not causal or political relationships.',
  layers:'Compare the same curated milieus across the seven relationship layers. Click any bridge for its records.'
}
export const signLabel=s=>s===1?'Cooperation (+1)':s===-1?'Opposition (−1)':'Neutral / unspecified (0)'
export const fmt=(x,n=3)=>x===null||x===undefined||!Number.isFinite(Number(x))?'—':Number(x).toFixed(n)
export const scopeColors=c=>COLORS[c]||'#8797a9'
