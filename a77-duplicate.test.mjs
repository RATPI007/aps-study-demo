import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const html=fs.readFileSync(new URL('./index.html',import.meta.url),'utf8');
const src=html.match(/function a77SameExam\(official,row\)\{[\s\S]*?\n\}/)[0];
const ctx={};vm.runInNewContext(src+';this.f=a77SameExam',ctx);const same=ctx.f;
const off={id:'official-2026-12-aps1',data:{date:'2026-12-14',time:'08:30',endTime:'10:00',module:'1',title:'APS 1 – Partie 2',kind:'Examen officiel'}};
const row=(data,id='ics75-abc')=>({id,data:{date:'2026-12-14',...data}});
test('import de l’école du 14.12 reconnu comme le même examen',()=>{
 assert.equal(same(off,row({title:'APS1 - Validation Partie 2 - Desarzens Julie, Kéraron Pauline -',time:'08:00',endTime:'10:30',kind:'Cours'})),true);
});
test('révision personnelle, autre module, autre jour ou autre horaire : conservés',()=>{
 assert.equal(same(off,row({title:'Révision APS 1 – Partie 2',time:'14:00',kind:'Révision'},'abc')),false);
 assert.equal(same(off,row({title:'APS 10 - Validation',time:'08:00',endTime:'10:30',kind:'Cours'})),false);
 assert.equal(same(off,row({title:'APS 3 - Validation',time:'08:00',endTime:'10:30',kind:'Cours'})),false);
 assert.equal(same(off,{id:'ics75-x',data:{date:'2026-12-15',title:'APS1 - Validation Partie 2',time:'08:00',kind:'Cours'}}),false);
 assert.equal(same(off,row({title:'APS1 - Validation Partie 2 debrief',time:'13:00',endTime:'14:00',kind:'Cours'})),false);
 assert.equal(same(off,row({title:'APS 1 cours',time:'08:00',endTime:'10:30',kind:'Cours'})),false);
});
test('a29Rows masque la copie importée sans effacer de données',()=>{
 assert.match(html,/for\(const y of rows\)if\(a77SameExam\(x,y\)\)hidden\.add\(y\.id\)/);
 assert.doesNotMatch(html.match(/function a29Rows\(\)\{[\s\S]*?\n\}/)[0],/updateProgress|deleted:true/);
});
test('V77 : temps de travail — fichiers valides et total attendu',()=>{
 const a=JSON.parse(fs.readFileSync(new URL('./temps-travail.json',import.meta.url),'utf8')),h=JSON.parse(fs.readFileSync(new URL('./release-history.json',import.meta.url),'utf8'));
 const total=a.avant+h.reduce((s,r)=>s+(Number(r.hours)||0),0);
 assert.ok(total>=41.5&&Number.isFinite(total));assert.match(html,/v77-hours\.js\?v=\d+/);
});
