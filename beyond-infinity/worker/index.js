import {rooms} from './rooms.js'
export default {async fetch(req,env){
 const path=new URL(req.url).pathname
 if(path==='/api/pair')return rooms(req,env.DB)
 if(path==='/'||path==='/index.html')return new Response(SHELL,{headers:{'Content-Type':'text/html;charset=utf-8','Cache-Control':'no-cache'}})
 return env.ASSETS?env.ASSETS.fetch(req):new Response('Not found',{status:404})
}}
