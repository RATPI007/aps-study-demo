import assert from 'node:assert/strict';
import {events88,sessions88,summary88,duration88,ago88,day88} from './v88-activity.mjs';
const T=Date.parse('2026-12-19T10:00:00'),m=60000;
const audit=[{type:'open',view:'home',at:T},{type:'view',view:'agenda',at:T+2*m},{type:'view',view:'agenda',at:T+2*m+1000},{type:'plan',view:'',at:T+3*m},{type:'popup',view:'',at:T+3*m},{type:'view',view:'study',at:T+5*m},
 {type:'view',view:'bilan',at:T+50*m},{type:'open',view:'home',at:T+52*m},{type:'open',view:'home',at:T-864e5}];
const ev=events88(audit,[{date:new Date(T+6*m).toISOString(),title:'APS 3',score:14,total:20}]);
assert.ok(ev.every(e=>['open','view','qcm'].includes(e.kind)),'pas de tâches ni d’actions');
assert.equal(ev.filter(e=>e.view==='agenda').length,1,'doublon retiré');
const s=sessions88(ev);
assert.equal(s.length,3,'veille, matin, puis reprise après 44 min');
assert.equal(s[1].steps.length,4);assert.equal(s[1].qcm,1);assert.equal(s[1].screens,3);
assert.equal(s[1].ms,6*m+60000);assert.equal(s[1].steps[0].ms,2*m);
assert.equal(s[2].steps.length,2,'ouverture 2 min après un écran : même session');
const sum=summary88(s,T+60*m);assert.equal(sum.activeDays,2);assert.equal(sum.count,3);assert.equal(sum.last,T+52*m);assert.equal(sum.week.at(-1).day,day88(T));assert.equal(sum.week.at(-1).sessions[0].start,T+50*m,'plus récente en premier');
assert.equal(duration88(65*m),'1 h 05');assert.equal(duration88(20*1000),'1 min');assert.equal(ago88(T,T+90*m),'il y a 2 h');
assert.deepEqual(sessions88(events88(null,null)),[]);
console.log('Activité V88 : sessions, filtres et durées OK.');
