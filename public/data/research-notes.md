# Christian-right multiplex network atlas — research notes

## Dataset and scope

The atlas is a cross-sectional research application. Its complete dataset contains:

| Measure | Count |
| --- | ---: |
| Entities | 603 |
| Typed relationship records | 982 |
| Unique structural dyads | 734 |
| Largest structural component | 480 |
| Structural isolates | 76 |
| Structural density | 0.4044% |
| Mean structural degree | 2.434 |
| Source registry entries | 214 |
| Specific predicates | 258 |
| Largest-component share | 79.6% |

The research covers institutional leadership, faculty, board roles, publication credits, interviews and guest appearances, signed declarations, event participation, legal representation, and explicitly documented opposition. The duplicate NatCon 2025 event is represented as one event entity; chair and speaker roles are distinguished. Source evidence is stored per relationship. Announced program participants are not treated as confirmed attendees. Public relationships are not automatically personal friendships, endorsements, financing, ideological agreement or evidence of coordination. A report describing a person's self-identified role is not verification of every claim on the page.

The default macro view includes all 19 curated milieus. Use the research-scope, layer, evidence-status, sign, entity-type and predicate controls to explore the network.

## Research findings to investigate visually

- **Religious-nationalist institutions and media**: American Reformer, Canon Press, New Christendom Press, CrossPolitic, ReformCon, Center for Baptist Leadership, and the Antioch Declaration connect among Reformed pastors, intellectuals, publishing and institutional projects.
- **Charismatic mobilization**: Wagner University and its publicly listed instructors connect apostolic training and the Seven Mountains framework. Revival Alliance and its member ministry networks reveal a different institutional structure. FlashPoint, POTUS Shield and The Courage Tour show specifically identified political/religious media and mobilization.
- **Cross-stream brokers**: Wilson's recorded TPUSA Believers Summit talk, Wallnau's TPUSA Faith appearance, the Faith Forward announcement, and Jentezen Franklin's affiliations/gatherings offer paths between Reformed, Pentecostal/charismatic and electoral mobilization. The path does not establish ideological convergence.
- **Transatlantic / postliberal channels**: NatCon, First Things, Compact, The Josias, Postliberal Order and the Wilberforce Academy expose institutional and intellectual interaction; Robinson's documented legal support documents a specific advocacy tie without implying membership.
- **Internal conflict**: recorded relations document doctrinal disagreement between Wilson and Jordan, Reaume/Riemenschneider criticism of Webbon, DeYoung's critique of Stephen Wolfe, Lindell/Driscoll dispute, and institutional repudiation of Bickle. These are different kinds of disagreement, not equivalent forms of animosity.

The structural graph contains 603 entities, 734 distinct unordered structural links, 91 components (including 76 isolates) and 103 computed communities including singleton communities. High betweenness hubs include Empowered21, Doug Wilson, TPUSA Faith, NatCon Washington 2025 and Jentezen Franklin. These rankings are sample-dependent and sensitive to large event and institution rosters. A concept isolate in the structural graph may still have many observed topic edges.

## Method and limitations

- Cross-sectional only. Event years are source-identification metadata; there is no temporal analysis.
- Inclusion and curated milieus are sampling categories and do not classify every actor or institution as far-right or Christian nationalist.
- The structural graph uses Documented and Announced status across Affiliation, Event, Collaboration, Communication and Political layers, excluding Topic and Conflict. The complete relationship register retains all seven layers and directions/signs.
- Stored analyses include centralities, components, modularity, eigenvector, five-layer participation, Burt constraint, inter-milieu neighbor share, QAP, exploratory regularized MPLE, signed triangles and the description-clustering diagnostic. The community calculation uses seed 42 multilevel Louvain-style local modularity optimization; structural positions use seeded Graphviz Neato component force layout. The lexical title pilot is a fixed demonstration using a small sampled corpus, not a comprehensive text analysis. Live weighted homophily uses the complete dataset; weights are analytic importance, not measured tie strength.
- Two-mode records remain explicit. Shared event or organization projection in the analysis tab discounts high-degree affiliations; it is an inferred association projection, not evidence of direct contact.
- This is a targeted public-record investigation, not a systematic review or comprehensive independent verification. Independent audit coverage varies and evidence basis is not separately coded for all records. Political stance and theological attributes remain partially coded and need additional independent sources. There are no inferred private relationships, funding amounts, or unsupported political identities.

## Files

- `atlas.json` — canonical complete dataset, including nodes, edges, sources, ontology and stored metrics
- `ontology.json` — derived typed predicates, layer and property definitions
- `atlas.graphml` — derived graph export for Gephi, Cytoscape Desktop and similar tools
- `nodes.csv`, `edges.csv`, `sources.csv` — derived tabular exports (UTF-8 BOM)
- `layouts.json`, `structural-sets.json` — saved layout coordinates and topology scope sets

The companion exports are generated directly from the canonical dataset. Refer to the project README for build, export and validation commands.
