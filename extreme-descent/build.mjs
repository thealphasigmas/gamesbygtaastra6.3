import * as esbuild from 'esbuild';
import fs from 'node:fs';
const out='dist/';
fs.mkdirSync(out,{recursive:true});
const result=await esbuild.build({entryPoints:['main.js'],bundle:true,minify:true,write:false,legalComments:'inline',target:'es2020'});
let css=fs.readFileSync('style.css','utf8').replace(/FONT\((.*?)\)/g,(_,file)=>'url(data:font/woff2;base64,'+fs.readFileSync('node_modules/@fontsource/'+file+'.woff2').toString('base64')+')');
let html=fs.readFileSync('page.html','utf8').replace('/*STYLE*/',()=>css).replace('/*BUNDLE*/',()=>result.outputFiles[0].text.replaceAll('</script','<\\/script'));
fs.writeFileSync(out+'index.html',html+'\n<!--'+fs.readFileSync('LICENSES.txt','utf8').replaceAll('--','—')+'-->');
