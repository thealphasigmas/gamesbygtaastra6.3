import {mkdir,cp,readFile,writeFile} from 'node:fs/promises'
import {build} from 'esbuild'
await mkdir('dist/server',{recursive:true})
await cp('.openai/hosting.json','dist/.openai/hosting.json')
await cp('drizzle','dist/.openai/drizzle',{recursive:true})
await build({entryPoints:['worker/index.js'],bundle:true,format:'esm',target:'es2022',outfile:'dist/server/index.js',define:{SHELL:JSON.stringify(await readFile('dist/client/index.html','utf8'))}})
