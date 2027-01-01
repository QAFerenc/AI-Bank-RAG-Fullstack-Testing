import{n as e,r as t,t as n}from"./index-CCf6AQD6.js";var r=new URL(`potion-BuAHv6Zx.bin`,import.meta.url).href,i=`MIT License

Copyright (c) 2024 Thomas van Dongen

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
`,a=new Set(e.stop.split(` `)),o=256,s=260;async function c(){let i=await fetch(r);if(!i.ok)throw Error(`Embedding table unavailable`);let c=function(e){let t=new DataView(e),n=t.getUint32(0,!0),r=4+Math.ceil(n/4)*4,i=new TextDecoder().decode(new Uint8Array(e,4,n)).split(`
`);if(e.byteLength!==r+i.length*s)throw Error(`Invalid embedding table`);let c=new Map(i.map((e,t)=>[e,r+t*s])),l=new Int8Array(e);function u(e){let t=[],n=0;for(;n<e.length;){let r=e.length;for(;r>n;){let i=c.get((n?`##`:``)+e.slice(n,r));if(i!==void 0){t.push(i);break}r--}if(r===n)return[];n=r}return t}return e=>{let n=new Float64Array(o);for(let r of e.toLowerCase().match(/[a-z]+/g)??[])if(!(a.has(r)||r.length>100))for(let e of u(r)){let r=t.getFloat32(e,!0);for(let t=0;t<o;t++)n[t]+=r*l[e+4+t]}let r=Math.hypot(...n)||1;return n.map(e=>e/r)}}(await i.arrayBuffer()),l=[];for(let[r,i]of Object.entries(e.sources)){let a=r===`services.json`?t.map(e=>e.answer):n[r.split(`.`)[0]].trim().split(/\r?\n/);for(let t of a.filter(Boolean)){let n=new Set([t,(i+` `+t).trim()]);for(let[r,i]of Object.entries(e.aliases))t.startsWith(r)&&n.add(i);l.push({source:r,text:t,vectors:[...n].map(c)})}}return{embed:c,passages:l}}var l;async function u(t){l??=c().catch(e=>{throw l=void 0,e});let{embed:n,passages:r}=await l,i=n(t),a=e=>e.reduce((e,t,n)=>e+t*i[n],0),[o,s]=r.map(({source:e,text:t,vectors:n})=>({source:e,text:t,score:Math.max(...n.map(a))})).sort((e,t)=>t.score-e.score);if(!(o.score<e.threshold||o.score-s.score<e.margin))return o}function d(){let e=document.createElement(`details`);e.className=`demo-note`;let t=document.createElement(`summary`);t.textContent=`Local search model · MinishLab potion-base-8M`;let n=document.createElement(`p`);n.textContent=i,e.append(t,n),document.querySelector(`.demo-note`).after(e)}export{u as semanticMatch,d as showLicense};