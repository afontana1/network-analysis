import { mkdir, copyFile } from 'node:fs/promises'
await mkdir('public/vendor', {recursive:true})
await copyFile('node_modules/mathjax/es5/tex-svg.js','public/vendor/tex-svg.js')
await copyFile('node_modules/mathjax/LICENSE','public/vendor/mathjax-LICENSE.txt')
