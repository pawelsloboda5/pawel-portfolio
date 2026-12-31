/**
 * The name fit as it runs in the page, before first paint. It is a string because it goes
 * into the head as an inline script. tests/fit.test.ts runs it against fitLine() in fit.ts,
 * so the two can't drift apart.
 *
 * CSS already sizes each line to fit at the narrowest width, so this only widens it.
 */

import { SAFETY, WIDTH_MAX, WIDTH_MIN, WIDTH_STEP } from './fit';

export const FIT_SCRIPT = `(function(){
var d=document;d.documentElement.classList.add('js');
function weight(w){var t=(w-62.5)/25;return Math.round(640+Math.min(1,Math.max(0,t))*160)}
function fit(){
var names=d.querySelectorAll('[data-fit]');
for(var i=0;i<names.length;i++){
var n=names[i],room=n.clientWidth,size=parseFloat(getComputedStyle(n).fontSize);
if(!room||!size)continue;
var target=room*${SAFETY}/size,lines=n.children;
for(var j=0;j<lines.length;j++){
var l=lines[j],e=(l.getAttribute('data-ems')||'').split(',').map(Number),w=${WIDTH_MIN};
if(e.length<2)continue;
if(e[0]<target){var k=0;while(k<e.length-1&&e[k+1]<=target)k++;
w=k===e.length-1?${WIDTH_MAX}:Math.floor((${WIDTH_MIN}+k*${WIDTH_STEP}+(target-e[k])/(e[k+1]-e[k])*${WIDTH_STEP})*10)/10}
l.style.fontStretch=w+'%';l.style.fontWeight=weight(w)}}}
window.__fit=fit;var t;
addEventListener('resize',function(){cancelAnimationFrame(t);t=requestAnimationFrame(fit)});
})();`;
