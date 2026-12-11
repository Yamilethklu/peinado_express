import * as sb from '../src/server-storage.mjs';
import {timingSafeEqual,createHash,randomUUID} from 'node:crypto';
const digest=s=>createHash('sha256').update(s).digest();
const targets=new Set(['coatepec','xalapa-araucarias','xalapa-avila-camacho','xalapa-cumbres','veracruz','merida','inicio','dias','eventos']);
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');
 if(req.method!=='POST')return res.status(405).json({error:'Método no permitido'});
 const secret=process.env.ADMIN_ACCESS_KEY,git=process.env.GITHUB_CONTENT_TOKEN;
 if(!secret||secret.length<12||(!git&&!sb.enabled()))return res.status(503).json({error:'Configura las credenciales privadas del panel.'});
 if(!timingSafeEqual(digest(req.headers.authorization||''),digest('Bearer '+secret)))return res.status(401).json({error:'Acceso incorrecto'});
 try{
 const {target,base64,kind='image'}=typeof req.body==='string'?JSON.parse(req.body):req.body||{};
 if(!targets.has(target)||!['image','video/mp4','video/webm'].includes(kind)||(target==='inicio'&&kind!=='image')||typeof base64!=='string'||base64.length>2800000||!/^[A-Za-z0-9+/]+={0,2}$/.test(base64))return res.status(400).json({error:'Archivo o destino inválido (máximo 2 MB comprimido).'});
 const bytes=Buffer.from(base64,'base64');
 const image=kind==='image',mp4=kind==='video/mp4',webm=kind==='video/webm';
 if(bytes.length<12||bytes.length>2000000)return res.status(400).json({error:'Máximo 2 MB por archivo procesado.'});
 const valid=image?bytes[0]===255&&bytes[1]===216&&bytes[2]===255&&bytes[bytes.length-2]===255&&bytes[bytes.length-1]===217:mp4?bytes.toString('ascii',4,8)==='ftyp':webm&&bytes.subarray(0,4).equals(Buffer.from([0x1a,0x45,0xdf,0xa3]));
 if(!valid)return res.status(400).json({error:'Formato de archivo inválido.'});
 const path=target+'/'+randomUUID()+'.'+(image?'jpg':mp4?'mp4':'webm');
 if(sb.enabled()){try{return res.status(201).json({src:await sb.uploadMedia(path,bytes,image?'image/jpeg':kind)})}catch{return res.status(502).json({error:'Supabase rechazó la carga. Revisa la clave privada y el almacenamiento.'})}}
 const r=await fetch('https://api.github.com/repos/Yamilethklu/peinado_express/contents/public/uploads/'+path,{method:'PUT',headers:{Authorization:'Bearer '+git,Accept:'application/vnd.github+json','User-Agent':'peinado-express-admin','X-GitHub-Api-Version':'2022-11-28','Content-Type':'application/json'},body:JSON.stringify({message:'Cargar multimedia '+target,content:bytes.toString('base64'),branch:'main'})});
 if(!r.ok){const hints={401:'Token inválido o vencido.',403:'Permiso de escritura denegado. El token necesita Contents: Read and write; revisa también las reglas de main.',404:'Repositorio inaccesible para escritura. Revisa el acceso del token a peinado_express.',409:'Conflicto de escritura. Intenta subir el archivo nuevamente.',422:'GitHub rechazó la ruta o la escritura. Revisa las reglas del repositorio.'};return res.status(502).json({error:'GitHub ('+r.status+', carga): '+(hints[r.status]||'No se pudo guardar el archivo.')})}
 return res.status(201).json({src:'/assets/uploads/'+path});
 }catch{return res.status(502).json({error:'No se pudo cargar el archivo.'})}
}