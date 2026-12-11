import {privacyReady} from './privacy.mjs';
export const validGoogle=id=>typeof id==='string'&&/^G-[A-Z0-9]{4,20}$/.test(id);
export const validMeta=id=>typeof id==='string'&&/^\d{5,25}$/.test(id);
export function analyticsConfig(d){if(!privacyReady(d))return {google:'',meta:''};return {google:validGoogle(d.googleAnalyticsId)?d.googleAnalyticsId:'',meta:validMeta(d.metaPixelId)?d.metaPixelId:''}}
export const publicEvent=(name,branch,category)=>({event:name,branch:branch||'inicio',...(category?{category}:{} )});
