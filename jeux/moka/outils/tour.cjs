// Exécuter avec Node.js (sans bibliothèque externe) depuis le dépôt ou l'archive.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const dossier=fs.existsSync(path.join(__dirname,'..','briques.js'))?'..':'../dist';
const src=['briques.js','matin.js'].map(x=>fs.readFileSync(path.join(__dirname,dossier,x),'utf8')).join('\n');
const api=vm.runInNewContext(src+'\n;({matinee,formeBrique,contourBrique,emboiter,defaireBrique,niveaux,tempsPourJouer,retourBriques,copieTour,chute,moules,largeurTour})');
let essais=0;
for(let m=0;m<api.moules.length;m++)for(let r=0;r<4;r++){
 const f=api.formeBrique({m,r});
 assert.ok(api.contourBrique(f).endsWith('Z'));assert.ok(f.p.length>0)
}
for(let partie=0;partie<66;partie++){
 const m=api.matinee(0),t=m.tour,poses=new Set();
 for(let i=0;i<42;i++){
   t.choix=(i+partie)%3;t.bac[t.choix].r=(i*partie+i)%4;
   const avant=JSON.stringify(t),x=partie%3?((i*37+partie)*.91)%10-1:4;
   const p=api.emboiter(t,x);
   const cellules=api.formeBrique(p).p.map(([x,y])=>[x+p.x,y+p.y]);
   assert.ok(cellules.some(([x,y])=>y===0||poses.has(x+','+(y-1))));
   for(const [x,y] of cellules){
     assert.ok(x>=0&&x<api.largeurTour&&y>=0);
     assert.ok(!poses.has(x+','+y));poses.add(x+','+y)
   }
   assert.equal(new Set(t.bac.map(b=>b.c)).size,3);
   api.defaireBrique(t);
   assert.deepEqual(JSON.parse(JSON.stringify(t)),JSON.parse(avant));api.emboiter(t,x);
   if(i===3||i===4)m.souvenirs[i-3]=api.copieTour(t);
   essais++
 }
 for(const etape of [0,1]){
   const precedent=api.retourBriques(m,etape);
   assert.deepEqual(precedent.tour,m.souvenirs[etape]);
   api.emboiter(precedent.tour,4);assert.equal(m.souvenirs[etape].pieces.length,4+etape)
 }
 for(let choix=0;choix<3;choix++){
   const suit=api.retourBriques(m,0);
   if(choix>0)assert.equal(api.retourBriques(suit,1).tour.pieces.length,5);
   while(suit.early<choix){api.emboiter(suit.tour,4);suit.early++}
   assert.equal(api.tempsPourJouer(suit),[6,3,0][choix]);
   while(api.tempsPourJouer(suit)>0){api.emboiter(suit.tour,4);suit.free++}
   assert.equal(suit.tour.pieces.length,[10,8,6][choix])
 }
}
console.log(essais+' poses et retraits, quatre rotations par forme, deux souvenirs et trois budgets vérifiés.');
