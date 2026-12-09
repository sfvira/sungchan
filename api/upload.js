import { put } from '@vercel/blob';
import { jwtVerify, decodeProtectedHeader, importX509 } from 'jose';
import { randomUUID } from 'node:crypto';
const max=4*1024*1024;
let certs={},expires=0;
async function key(header){
 if(header.alg!=='RS256'||typeof header.kid!=='string')throw Error('Invalid token');
 if(Date.now()>=expires||!Object.hasOwn(certs,header.kid)){
  const r=await fetch('https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com');
  if(!r.ok)throw Error('Certificate service unavailable');
  certs=await r.json();expires=Date.now()+1000*Number(r.headers.get('cache-control')?.match(/max-age=(\d+)/)?.[1]||300);
 }
 if(!Object.hasOwn(certs,header.kid))throw Error('Unknown key');return importX509(certs[header.kid],'RS256');
}
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='POST')return res.status(405).json({error:'POST required'});
 const project=process.env.VITE_FIREBASE_PROJECT_ID,admin=process.env.VITE_ADMIN_UID;
 if(!project||!admin||!process.env.BLOB_READ_WRITE_TOKEN)return res.status(503).json({error:'Upload configuration missing in Vercel'});
 try{const token=String(req.headers.authorization||'').match(/^Bearer (\S+)$/)?.[1];if(!token)throw Error();const {payload}=await jwtVerify(token, key,{algorithms:['RS256'],issuer:'https://securetoken.google.com/'+project,audience:project,requiredClaims:['exp','iat','sub','auth_time']});if(payload.sub!==admin||typeof payload.auth_time!=='number'||payload.auth_time>Date.now()/1000||payload.iat>Date.now()/1000)throw Error();}catch{return res.status(403).json({error:'Admin authentication required. Sign in again.'});}
 const type=String(req.headers['content-type']||'').split(';')[0];const ext={'image/jpeg':'jpg','image/png':'png','image/webp':'webp','image/gif':'gif'}[type];if(!ext)return res.status(415).json({error:'Unsupported image format'});
 try{let body;if(Buffer.isBuffer(req.body))body=req.body;else if(typeof req.body==='string')return res.status(400).json({error:'Binary image required'});else{const chunks=[];let size=0;for await(const chunk of req){size+=chunk.length;if(size>max)return res.status(413).json({error:'Image must be under 4 MB'});chunks.push(chunk)}body=Buffer.concat(chunks)}if(!body.length||body.length>max)return res.status(413).json({error:'Image must be under 4 MB'});
 const valid=ext==='jpg'?body[0]===255&&body[1]===216&&body[2]===255:ext==='png'?body.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])):ext==='gif'?['GIF87a','GIF89a'].includes(body.toString('ascii',0,6)):body.toString('ascii',0,4)==='RIFF'&&body.toString('ascii',8,12)==='WEBP';if(!valid)return res.status(415).json({error:'Invalid image file'});
 const blob=await put('media/'+randomUUID()+'.'+ext,body,{access:'public',contentType:type,addRandomSuffix:true});return res.status(200).json({url:blob.url});}catch(err){console.error('Blob upload failed:',err.message);return res.status(502).json({error:'Blob upload failed. Check Vercel Storage connection and quota.'})}
}
