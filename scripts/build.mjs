import {renderPages} from '../src/render-pages.mjs';
import {readFile,writeFile,mkdir,copyFile,access,cp} from 'node:fs/promises';
import {generalServices,waLink,categoryId} from '../src/site.mjs';
import {carousel,responsiveImage} from '../src/media.mjs';
import {siteOrigin,metadata,sitemap} from '../src/seo.mjs';
import {analyticsConfig} from '../src/analytics.mjs';
import {privacyReady} from '../src/privacy.mjs';
const origin=siteOrigin();
const d=JSON.parse(await readFile('src/content.json','utf8'));
await mkdir('dist/assets',{recursive:true});
for(const f of ['styles.css','decor.svg','client.js','site.mjs','cloud.svg','logo.svg','welcome.js','analytics-client.js'])await copyFile('src/'+f,'dist/assets/'+f);
try{await access('public/uploads');await cp('public/uploads','dist/assets/uploads',{recursive:true})}catch(e){if(e.code!=='ENOENT')throw e}
// Public pages are served by api/page; do not generate conflicting static index files in Vercel.
if(!process.env.VERCEL){for(const [path,html] of Object.entries(renderPages(d,origin))){const dir='dist'+path;await mkdir(dir,{recursive:true});await writeFile(dir+'index.html',html);}}
await mkdir('dist/admin',{recursive:true});await copyFile('src/admin.html','dist/admin/index.html');await copyFile('src/admin.js','dist/assets/admin.js');await copyFile('src/content.json','dist/assets/content.json');console.log('Generadas 7 páginas públicas y panel de administración en dist/');
const xml=sitemap(origin,d.branches);if(xml)await writeFile('dist/sitemap.xml',xml);await writeFile('dist/robots.txt','User-agent: *\nDisallow: /admin/\nDisallow: /api/\n'+(xml?'Sitemap: '+origin+'/sitemap.xml\n':''));

