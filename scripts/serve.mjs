import http from 'node:http';
import {createReadStream} from 'node:fs';
import {stat} from 'node:fs/promises';
import {extname, resolve, sep} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = fileURLToPath(new URL('../docs',import.meta.url));
const prefix='/the-last-understudy';
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css',
 '.wasm':'application/wasm','.mp4':'video/mp4','.mp3':'audio/mpeg','.vtt':'text/vtt; charset=utf-8',
 '.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.woff2':'font/woff2','.txt':'text/plain',
 '.webmanifest':'application/manifest+json'};
export function serve(port=0) {
 const app=http.createServer(async(req,res)=>{
  try {
    const requestUrl=new URL(req.url,'http://localhost');
    let path=decodeURIComponent(requestUrl.pathname);
    if (path===prefix || path===prefix+'/play' || path==='/play') {
      res.writeHead(302,{location:path+'/'});res.end();return;
    }
    if(path.startsWith(prefix+'/'))path=path.slice(prefix.length);
    if(path.endsWith('/'))path+='index.html';
    const name=resolve(root,'.'+path);
    if(!name.startsWith(root+sep)||!['GET','HEAD'].includes(req.method))throw Error();
    const {size}=await stat(name);
    const range=req.headers.range?.match(/^bytes=(\d+)-(\d*)$/);
    const start=range?+range[1]:0,end=range?.[2]?Math.min(size-1,+range[2]):size-1;
    if(start>end||start>=size){res.writeHead(416);res.end();return}
    res.writeHead(range?206:200,{
      'Content-Type':mime[extname(name)]||'application/octet-stream','Content-Length':end-start+1,
      'Cache-Control':'no-cache','Accept-Ranges':'bytes',
      ...(range?{'Content-Range':'bytes '+start+'-'+end+'/'+size}:{})
    });
    if(req.method==='HEAD')res.end();else createReadStream(name,{start,end}).pipe(res);
  }catch {res.writeHead(404);res.end('Not found')}
 });
 return new Promise((done,reject)=>app.on('error',reject).listen(port,'127.0.0.1',()=>done(app)));
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 const app=await serve(Number(process.env.PORT||41831));
 console.log('Playbill at http://127.0.0.1:'+app.address().port+prefix+'/');
}
