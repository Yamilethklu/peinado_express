import {createHash,timingSafeEqual} from 'node:crypto';
import {handleUpload} from '@vercel/blob/client';
const digest=s=>createHash('sha256').update(s).digest();
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='POST')return res.status(405).json({error:'Método no permitido'});
 const secret=process.env.ADMIN_ACCESS_KEY;
 if(!secret||secret.length<24||!process.env.BLOB_READ_WRITE_TOKEN)return res.status(503).json({error:'Almacenamiento de videos grandes pendiente de conectar en Vercel.'});
 try{
 const body=typeof req.body==='string'?JSON.parse(req.body):req.body;
 const response=await handleUpload({body,request:req,onBeforeGenerateToken:async(pathname)=>{
 if(!timingSafeEqual(digest(req.headers.authorization||''),digest('Bearer '+secret)))throw Error('Acceso incorrecto');
 if(!/^peinado-express\/(coatepec|xalapa-araucarias|xalapa-avila-camacho|xalapa-cumbres|veracruz|merida|dias|eventos)\/[a-f0-9-]{36}\.(mp4|webm)$/.test(pathname))throw Error('Destino inválido');
 return {allowedContentTypes:pathname.endsWith('.mp4')?['video/mp4']:['video/webm'],maximumSizeInBytes:100000000,addRandomSuffix:true};
 },onUploadCompleted:async()=>{}});
 return res.status(200).json(response);
 }catch{return res.status(400).json({error:'No se pudo autorizar la carga de video. Revisa el acceso y la conexión de Blob.'})}
}
