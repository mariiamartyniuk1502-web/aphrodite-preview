'use strict';
// Small self-hosted API. Requires Node.js 20+. Review data lives in DATA_DIR.
const http=require('node:http');
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const root=__dirname;
const dataDir=path.resolve(process.env.DATA_DIR||path.join(root,'data'));
const dataFile=path.join(dataDir,'reviews.json');
const PORT=Number(process.env.PORT||3000);
fs.mkdirSync(dataDir,{recursive:true});
if(!fs.existsSync(dataFile))fs.writeFileSync(dataFile,'[]\n',{flag:'wx'});
const recent=new Map();
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.jpeg':'image/jpeg','.jpg':'image/jpeg','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.ico':'image/x-icon'};
const reply=(res,status,data,headers={})=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...headers});res.end(JSON.stringify(data));};
function readReviews(){return JSON.parse(fs.readFileSync(dataFile,'utf8'));}
function writeReviews(rows){const tmp=dataFile+'.'+process.pid+'.tmp';fs.writeFileSync(tmp,JSON.stringify(rows,null,2)+'\n');fs.renameSync(tmp,dataFile);}
function clean(value){return typeof value==='string'?value.trim():'';}
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost');
 if(url.pathname==='/api/reviews'){
  if(req.method==='GET'){try{return reply(res,200,readReviews().slice().reverse().slice(0,100));}catch{return reply(res,500,{error:'Unable to load reviews.'});}}
  if(req.method!=='POST')return reply(res,405,{error:'Method not allowed.'},{Allow:'GET, POST'});
  if(!req.headers['content-type']?.startsWith('application/json'))return reply(res,415,{error:'JSON required.'});
  let raw='';req.on('data',chunk=>{raw+=chunk;if(raw.length>8000)req.destroy();});
  req.on('end',()=>{
   let input;try{input=JSON.parse(raw);}catch{return reply(res,400,{error:'Invalid request.'});}
   if(clean(input.website))return reply(res,200,{ok:true}); // bot honeypot
   const name=clean(input.name),comment=clean(input.comment),rating=input.rating;
   if(name.length<2||name.length>70||comment.length<10||comment.length>1000||!Number.isInteger(rating)||rating<1||rating>5)return reply(res,400,{error:'Enter a name (2–70 characters), a rating of 1–5, and a review (10–1000 characters).'});
   const ip=req.socket.remoteAddress||'unknown';const now=Date.now();if(now-(recent.get(ip)||0)<60000)return reply(res,429,{error:'Please wait a minute before submitting another review.'});
   try{const rows=readReviews();rows.push({id:crypto.randomUUID(),name,rating,comment,createdAt:new Date().toISOString()});writeReviews(rows);recent.set(ip,now);return reply(res,201,{ok:true});}catch{return reply(res,500,{error:'Could not save the review.'});}
  });return;
 }
 if(req.method!=='GET'&&req.method!=='HEAD'){res.writeHead(405);return res.end();}
 let requested;try{requested=decodeURIComponent(url.pathname);}catch{res.writeHead(400);return res.end();}
 const file=path.resolve(root,'.'+(requested==='/'?'/index.html':requested));
 if(!file.startsWith(root+path.sep)||file.startsWith(dataDir+path.sep)||file===dataFile||!['.html','.css','.js','.jpeg','.jpg','.png','.svg','.webp','.ico'].includes(path.extname(file).toLowerCase())){res.writeHead(404);return res.end();}
 fs.stat(file,(err,stats)=>{if(err||!stats.isFile()){res.writeHead(404);return res.end();}res.writeHead(200,{'Content-Type':mime[path.extname(file).toLowerCase()]||'application/octet-stream','X-Content-Type-Options':'nosniff'});if(req.method==='HEAD')return res.end();fs.createReadStream(file).pipe(res);});
});
server.listen(PORT,()=>console.log(`Aphrodite website: http://localhost:${PORT}`));
