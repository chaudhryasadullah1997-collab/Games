// Tiny static server for the game: node serve.js, then open http://localhost:8123
const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'game'),port=8123;
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp'};
http.createServer((req,res)=>{
  let p='';try{p=decodeURIComponent(req.url.split('?')[0])}catch{}
  const file=path.join(root,p==='/'||!p?'index.html':p);
  if(!file.startsWith(root+path.sep)){res.writeHead(403);return res.end()}
  fs.readFile(file,(err,data)=>{
    if(err){res.writeHead(404);return res.end('Not found')}
    res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'});res.end(data);
  });
}).listen(port,'127.0.0.1',()=>console.log(`Fractured Realms: http://localhost:${port}`));
