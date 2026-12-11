import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {validate} from '../api/admin-content.js';import {categoryId,waLink} from '../src/site.mjs';import {safeMediaUrl} from '../src/media.mjs';
const current=()=>JSON.parse(readFileSync(new URL('../src/content.json',import.meta.url),'utf8'));
test('el catálogo publicado cumple validación del panel',()=>assert.doesNotThrow(()=>validate(current())));
test('rechaza precios negativos',()=>{const d=current();d.branches[0].services[0].price=-1;assert.throws(()=>validate(d))});
test('rechaza láser fuera de Cumbres',()=>{const d=current();d.branches[0].services.push({category:'Depilación',name:'Láser · Axila',price:325});assert.throws(()=>validate(d))});
test('rechaza promociones con vigencia invertida',()=>{const d=current();Object.assign(d.promotions[0],{start:'2027-02-01',end:'2027-01-01'});assert.throws(()=>validate(d))});
test('enlaces de categorías y medios seguros',()=>{assert.equal(categoryId('Cejas y pestañas'),'precio-cejas-y-pestanas');assert.equal(safeMediaUrl('javascript:alert(1)'),false);assert.equal(waLink('123','Hola'),null)});
