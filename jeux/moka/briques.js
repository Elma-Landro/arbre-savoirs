/* Petit atelier de Moka. Coordonnées entières, origine au bas de la tour.
   Une pièce ne peut se poser qu'au sommet d'au moins une colonne ou sur le socle. */
'use strict';
const largeurTour=8;
const moules=[
 ['111'],['10','11'],['11','11'],['11'],['010','111'],['110','011'],['1'],['100','111'],['101','111']
];
const plastiques=[
 ['rouge','#ff8360','#f43722','#b52118','#7e231b'],
 ['bleue','#58c9ff','#1484ee','#1155b5','#14357d'],
 ['jaune','#fff381','#ffcd1b','#ea8212','#a34a08'],
 ['verte','#b5f877','#56cb38','#199245','#116037'],
 ['violette','#e9a1ff','#ad62df','#7531b3','#552380'],
 ['orange','#ffcf59','#ff8027','#e9511a','#9f340f'],
 ['turquoise','#80ffe2','#0fceba','#008787','#105c68']
];
function nouvelleTour(){
 return {pieces:[],bac:[{m:0,c:0,r:0},{m:1,c:1,r:0},{m:2,c:2,r:0}],choix:0};
}
function copieTour(t){return JSON.parse(JSON.stringify(t))}
function formeBrique({m,r}){
 const lignes=moules[m];
 let p=[];
 lignes.forEach((s,j)=>[...s].forEach((a,x)=>{if(a==='1')p.push([x,lignes.length-1-j])}));
 for(let i=0;i<r;i++){
   const mx=Math.max(...p.map(v=>v[0]));
   p=p.map(([x,y])=>[y,mx-x])
 }
 return {p,w:1+Math.max(...p.map(v=>v[0])),h:1+Math.max(...p.map(v=>v[1]))}
}
function niveaux(t){
 const n=Array(largeurTour).fill(0);
 for(const b of t.pieces)for(const [x,y] of formeBrique(b).p)n[b.x+x]=Math.max(n[b.x+x],b.y+y+1);
 return n
}
function chute(t,centre,n=niveaux(t)){
 const b=t.bac[t.choix],f=formeBrique(b);
 const x=Math.max(0,Math.min(largeurTour-f.w,Math.round(centre-f.w/2)));
 const y=Math.max(...f.p.map(([i,j])=>n[x+i]-j));
 return {...b,x,y,case:t.choix}
}
function emboiter(t,centre){
 const b=chute(t,centre),k=t.choix;
 t.pieces.push(b);
 // Seul le compartiment utilisé se remplit à nouveau.
 const i=t.pieces.length;
 const m=[3,4,7,6,5,0,8,2,1][(i-1+k*2)%9];
 let c=(i+2)%plastiques.length;
 while(t.bac.some(v=>v.c===c))c=(c+1)%plastiques.length;
 t.bac[k]={m,c,r:0};
 return b
}
function defaireBrique(t){
 const b=t.pieces.pop();if(!b)return;
 t.choix=b.case;t.bac[b.case]={c:b.c,m:b.m,r:b.r};
}
function emblemeBrique(n=3){
 return '<svg viewBox="0 0 100 100" aria-hidden="true">'+[0,1,2].slice(0,n).map((c,j)=>{
   const [_,clair,corps,ombre,trait]=plastiques[c],x=16+7*j,y=50+12*n-21-j*22;
   return '<g transform="translate('+x+' '+y+')" stroke="'+trait+'" stroke-width="2.7" fill="'+corps+'">'+
     '<rect x="7" y="-7" width="17" height="11" rx="3"/><rect x="32" y="-7" width="17" height="11" rx="3"/><rect width="57" height="23" rx="4"/><path d="M5 5H50" stroke="'+clair+'" stroke-width="5"/><path d="M5 18H52" stroke="'+ombre+'" stroke-width="4"/></g>'
 }).join('')+'</svg>'
}
// Former un seul contour, même pour les briques en escalier, en L et en créneau.
function contourBrique(f){
 const bords=new Map();
 for(const [x,y] of f.p){
   const coin=[[x,y],[x,y+1],[x+1,y+1],[x+1,y]];
   coin.forEach((a,i)=>{
     const b=coin[(i+1)%4];
     if(!bords.delete(b+'/'+a))bords.set(a+'/'+b,[a,b])
   })
 }
 const suite=new Map([...bords.values()].map(([a,b])=>[String(a),b]));
 let a=suite.values().next().value,d='M';
 for(let i=0;i<suite.size;i++){
   d+=a[0]*50+' '+(-a[1]*40)+' ';a=suite.get(String(a))
 }
 return d+'Z'
}
function matiere(){
 return '<svg width="0" height="0" aria-hidden="true" style="position:absolute"><defs>'+plastiques.map(([_,a,b,c],i)=>
 '<linearGradient id="plastique'+i+'" x2="0" y2="1"><stop stop-color="'+a+'"/><stop offset=".25" stop-color="'+b+'"/><stop offset=".78" stop-color="'+b+'"/><stop offset="1" stop-color="'+c+'"/></linearGradient>').join('')+'</defs></svg>'
}
function dessinBrique(b,f=formeBrique(b)){
 const [_,a,c,s,t]=plastiques[b.c],d=contourBrique(f);
 let haut='',reflet='';
 for(const [i,j] of f.p){
   if(f.p.some(([u,v])=>i===u&&j+1===v))continue;
   const x=50*i,y=-40*(j+1);
   haut+='<g transform="translate('+x+' '+y+')"><rect x="10" y="-12" width="30" height="15" rx="4" fill="'+s+'" stroke="'+t+'" stroke-width="2.5"/><rect x="12" y="-11" width="24" height="10" rx="3" fill="'+c+'"/><ellipse cx="25" cy="-10.5" rx="14" ry="3" fill="'+a+'"/><path d="M15 -10h7" stroke="white" opacity=".8" stroke-linecap="round" stroke-width="2"/></g>';
   reflet+='<path d="M'+(x+3)+' '+(y+3)+'h44" stroke="#fff9c9" stroke-opacity=".62" stroke-width="3.5" stroke-linecap="round"/>'
 }
 return haut+'<g stroke-linejoin="round"><path d="'+d+'" stroke="'+t+'" stroke-width="4.3" fill="'+s+'"/><path d="'+d+'" stroke="'+s+'" stroke-width="1" fill="url(#plastique'+b.c+')" transform="translate(0 -2)"/>'+reflet+'</g>'
}
function miniatureBrique(b){
 const f=formeBrique(b);
 return '<svg viewBox="-8 '+(-40*f.h-21)+' '+(50*f.w+16)+' '+(40*f.h+30)+'" aria-hidden="true">'+dessinBrique(b,f)+'</svg>'
}
function monterAtelier(el,t,{onPose,onRecommence,libre=false}){
 const initiale=copieTour(t);
 const tourner='<svg viewBox="0 0 50 50" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M41 25a16 16 0 1 1-7-13M40 5v14H25"/></svg>';
 const nuage='<span class="nuageTour" role="img" aria-label="La tour monte vers les nuages"><span></span></span>';
 const retour='<button type="button" class="outilTour recommencerTour" aria-label="Recommencer, appui long" title="Recommencer par un appui long">'+tourner+
  '<svg class="appuiTour" viewBox="0 0 56 56" aria-hidden="true"><circle cx="28" cy="28" r="25" fill="none" stroke="currentColor" pathLength="100" stroke-width="5"/></svg></button>';
 const annuler='<button class="outilTour retirerBloc" aria-label="Enlever la dernière brique"><svg viewBox="0 0 32 32" aria-hidden="true"><path stroke="currentColor" stroke-linecap="round" stroke-width="5" d="M6 16H26"/></svg></button>';
 el.innerHTML=matiere()+'<div class="cielTour"><button class="socleBriques" aria-label="Poser la brique sur la tour"><svg class="batie" aria-hidden="true"></svg></button>'+
 nuage+retour+(libre?annuler:'')+'</div>'+
 '<div class="tiroir">'+t.bac.map((_,j)=>'<button data-bac="'+j+'" class="pieceBac"></button>').join('')+'</div>';
 const cible=el.querySelector('.socleBriques'), plateau=el.querySelector('.batie');
 const but=el.querySelector('.nuageTour'), retourDebut=el.querySelector('.recommencerTour');
 const touches=[...el.querySelectorAll('.pieceBac')],retirer=el.querySelector('.retirerBloc');
 let actif=false,centre=4,doigt=null,suivi=null,geo=null,attente=0,drapeau=false,montre=false;
 let appui=null;

 function tracer(anime=false){
   const rect=cible.getBoundingClientRect(),large=rect.width,haut=rect.height;
   if(!large||!haut)return;
   const n=niveaux(t),h=Math.max(...n),prochaine=formeBrique(t.bac[t.choix]);
   const lignes=Math.max(5,h+(drapeau?2.45:actif?prochaine.h+1.25:1.55));
   const reserve=but.offsetTop+but.offsetHeight;
   const pas=Math.min(large/8.9,Math.max(haut*.44,haut-reserve)/(.8*Math.min(lignes,libre?23:100)+.58));
   const x=(large-largeurTour*pas)/2,sol=haut-.55*pas;
   geo={pas,x,sol};
   // Quand la tour dépasse la fenêtre, la caméra suit la pièce visée,
   // même si l'on veut élargir une partie basse de la construction.
   const ancre=montre?chute(t,centre,n):t.pieces.at(-1);
   const hauteur=libre&&ancre?Math.max(0,Math.min(lignes-23,ancre.y-7)):0;
   let bois='<rect x="-18" y="-3" width="436" height="26" rx="9" stroke="#743e21" stroke-width="3" fill="#c37031"/><rect x="-15" y="-3" width="430" height="17" rx="7" fill="#ffb74c"/><path d="M-7 1H405" stroke="#ffe0a2" stroke-width="6" stroke-linecap="round"/>';
   for(let i=0;i<8;i++)bois+='<rect x="'+(10+i*50)+'" y="-12" width="30" height="10" rx="3" fill="#ffcf60" stroke="#aa6122" stroke-width="2"/>';
   let objets='',cibleColonne='';
   t.pieces.forEach((b,j)=>{
     if(libre&&(b.y<hauteur-4||b.y>hauteur+25))return;
     objets+='<g transform="translate('+b.x*50+' '+(-b.y*40)+')"><g class="'+(anime&&j===t.pieces.length-1?'clicBrique':'')+'">'+dessinBrique(b)+'</g></g>'
   });
   if(drapeau&&h){
     const x=n.indexOf(h)*50+25;
     objets+='<g transform="translate('+x+' '+(-h*40)+') scale('+(x>331?-1:1)+' 1)"><g class="fanion"><path d="M0 -3V-79" stroke="#7e3e1a" stroke-width="7" stroke-linecap="round"/><path d="M1 -76Q22 -88 46 -74L75 -74 61 -55 74 -37Q43 -33 32 -40Q12 -44 1 -37Z" stroke="#a32216" stroke-width="3" fill="#ff452b"/><path d="M32 -74 15 -55H28L20 -43 43 -61H31L44 -72Z" fill="#ffed76"/><circle cy="-81" r="6.5" fill="#ffbd12" stroke="#b75e15" stroke-width="2"/></g></g>'
   }
   if(actif){
     const b=chute(t,centre,n),f=formeBrique(b);
     cibleColonne='<g transform="translate('+b.x*50+' '+(-b.y*40)+')"><path d="'+contourBrique(f)+'" stroke="white" stroke-width="3.7" stroke-dasharray="7 5" stroke-linejoin="round" fill="'+(doigt?plastiques[b.c][2]:'#fff')+'" fill-opacity=".32"/>'+
      '<path class="reperePose" d="M'+(f.w*25)+' '+(-40*f.h-46)+'v27m-13 -13 13 13 13 -13" stroke="white" fill="none" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></g>'
   }
   plateau.setAttribute('viewBox','0 0 '+large+' '+haut);
   plateau.innerHTML='<g transform="translate('+x+' '+(sol+hauteur*pas*.8)+') scale('+pas/50+')">'+bois+objets+cibleColonne+'</g>';
 }
 function afficherBac(pivote=false){
   touches.forEach((b,j)=>{
     const p=t.bac[j],choisie=actif&&j===t.choix;
     b.setAttribute('aria-label','Brique '+plastiques[p.c][0]+(choisie?', toucher pour la faire tourner':''));
     b.setAttribute('aria-pressed',String(j===t.choix));
     b.innerHTML=miniatureBrique(p)+(choisie?'<span class="repereRotation'+(pivote?' tourne':'')+'">'+tourner+'</span>':'')
   });
   retourDebut.disabled=!actif;
   if(retirer)retirer.disabled=!actif||!t.pieces.length
 }
 function faireTourner(){
   const b=t.bac[t.choix];b.r=(b.r+1)%4;
   tone(400,0,.11,.035,760);montre=true;afficherBac(true);tracer()
 }
 function finGeste(){doigt=null;suivi?.remove();suivi=null}
 // L'appui doit être continu. Un doigt qui glisse hors du bouton annule le geste.
 function annuleAppui(){
   if(!appui)return;
   clearTimeout(appui.timer);appui=null;
   retourDebut.classList.remove('enAppui')
 }
 function demarreAppui(id){
   if(!actif||doigt||appui)return;
   retourDebut.classList.add('enAppui');
   appui={id,timer:setTimeout(()=>{
     annuleAppui();
     if(!actif||!el.isConnected||document.hidden)return;
     Object.assign(t,copieTour(initiale));
     centre=4;drapeau=false;ouvrir(true);
     sound('cloth');onRecommence?.()
   },950)}
 }
 retourDebut.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0)return;
   retourDebut.setPointerCapture(e.pointerId);
   demarreAppui(e.pointerId)
 };
 retourDebut.onpointermove=e=>{
   if(appui?.id!==e.pointerId)return;
   const r=retourDebut.getBoundingClientRect();
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)annuleAppui()
 };
 retourDebut.onpointerup=retourDebut.onpointercancel=retourDebut.onlostpointercapture=e=>{
   if(e.pointerId===appui?.id)annuleAppui()
 };
 retourDebut.oncontextmenu=e=>e.preventDefault();
 retourDebut.onkeydown=e=>{
   if(e.key===' '||e.key==='Enter'){e.preventDefault();if(!e.repeat)demarreAppui('clavier')}
 };
 retourDebut.onkeyup=retourDebut.onblur=annuleAppui;
 document.addEventListener('visibilitychange',annuleAppui);
 function ouvrir(ok){
   annuleAppui();finGeste();actif=ok;
   el.classList.toggle('pauseBriques',!ok);
   touches.forEach(b=>b.disabled=!ok);cible.disabled=!ok;
   montre=ok;afficherBac();tracer()
 }
 function poser(){
   if(!actif||appui||performance.now()<attente||!el.isConnected)return;
   attente=performance.now()+240;
   enableSound();finGeste();
   const b=emboiter(t,centre);
   montre=false;
   onPose?.(t.pieces.length);
   if(!el.isConnected)return;
   afficherBac();tracer(true);
   const v=392*2**([0,2,4,7,9,12,14,16,19,21][(t.pieces.length-1)%10]/12);
   tone(188,0,.085,.064,72,'triangle');tone(v,.07,.17,.035,v*1.014);tone(v*1.5,.11,.14,.012);
   const obj=el.querySelector('.clicBrique');if(obj)sparkle(obj,8);
   if(t.pieces.length%5===2&&!matchMedia('(prefers-reduced-motion: reduce)').matches)passageMouette()
 }
 function passageMouette(){
   const oiseau=document.createElement('span');
   oiseau.className='mouetteVol';
   oiseau.innerHTML='<svg viewBox="0 0 124 64" aria-hidden="true"><path d="M66 38Q81 8 118 16L102 22 107 25Q81 22 78 44Z" fill="#d2ebf5" stroke="#246685" stroke-width="2"/><path d="M90 37L119 43L91 48Z" fill="#ffb024" stroke="#be6024" stroke-width="2"/><path d="M89 47Q78 64 42 53L20 54 28 45 16 39 48 41 73 38Q78 25 90 31Q102 37 89 47Z" fill="#fffdf3" stroke="#246685" stroke-width="2"/><circle cx="89" cy="37" r="2.8" fill="#092f55"/><g class="aile"><path d="M55 46Q43 20 9 18L25 14 20 9Q56 7 72 41" fill="#fffdf3" stroke="#246685" stroke-width="2"/><path d="M23 18L10 18 25 14 20 9 39 10Z" fill="#34618b"/></g></svg>';
   el.querySelector('.cielTour').append(oiseau);
   oiseau.onanimationend=e=>{if(e.target===oiseau)oiseau.remove()}
 }
 function viser(e){
   const r=cible.getBoundingClientRect();
   centre=Math.max(.5,Math.min(7.5,(e.clientX-r.left-geo.x)/geo.pas));
   montre=true;tracer()
 }
 function attraper(e,k){
   if(!actif||appui||doigt||!e.isPrimary||e.button>0||!geo)return;
   enableSound();
   const b=e.currentTarget;
   // Mémoriser la sélection avant l'appui. Un glisser ne tourne jamais la pièce.
   doigt={id:e.pointerId,x:e.clientX,y:e.clientY,deBac:k!=null,choisie:k===t.choix};
   b.setPointerCapture(e.pointerId);
   if(k!=null){
     t.choix=k;montre=true;afficherBac();tracer();
     if(!doigt.choisie)tone(550,0,.066,.028,820)
   }
   else viser(e)
 }
 const glisse=e=>Math.hypot(e.clientX-doigt.x,e.clientY-doigt.y)>8;
 function suivre(e){
   if(!doigt||e.pointerId!==doigt.id)return;
   if(!suivi&&glisse(e)){
     suivi=document.createElement('span');suivi.className='emportee';
     suivi.innerHTML=miniatureBrique(t.bac[t.choix]);
     const f=formeBrique(t.bac[t.choix]);
     suivi.style.width=Math.max(55,(f.w+.32)*geo.pas)+'px';
     document.body.append(suivi)
   }
   if(suivi){
     suivi.style.left=e.clientX+'px';suivi.style.top=e.clientY+'px';viser(e)
   }
 }
 function lacher(e){
   if(!doigt||e.pointerId!==doigt.id)return;
   const r=cible.getBoundingClientRect();
   const valide=e.clientX>=r.left-10&&e.clientX<=r.right+10&&e.clientY>=r.top-10&&e.clientY<=r.bottom+10;
   if(doigt.choisie&&!suivi&&!glisse(e)){finGeste();faireTourner()}
   else if((!doigt.deBac||suivi||glisse(e))&&valide){viser(e);finGeste();poser()}
   else {finGeste();tracer()}
 }
 for(const [k,b] of [...touches,cible].entries()){
   const i=b===cible?null:k;
   b.onpointerdown=e=>attraper(e,i);b.onpointermove=suivre;b.onpointerup=lacher;
   b.onpointercancel=b.onlostpointercapture=e=>{if(doigt?.id===e.pointerId){finGeste();tracer()}};
   b.onclick=e=>{
     // Clavier ou activation assistée. Les gestes ont déjà été traités au relâchement.
     if(e.detail||e.pointerType||!actif||doigt||appui)return;
     enableSound();
     if(i===null)poser();
     else if(i===t.choix)faireTourner();
     else{t.choix=i;montre=true;afficherBac();tracer()}
   };
 }
 cible.onkeydown=e=>{
   if(['ArrowLeft','ArrowRight'].includes(e.key)){
     e.preventDefault();centre=Math.max(.5,Math.min(7.5,centre+(e.key==='ArrowRight'?1:-1)));montre=true;tracer()
   }
 };
 if(retirer)retirer.onclick=()=>{
   if(!actif||doigt||appui)return;
   defaireBrique(t);montre=true;afficherBac();tracer();tone(620,0,.2,.04,320)
 };
 const taille=new ResizeObserver(()=>tracer());
 taille.observe(cible);
 ouvrir(false);
 return {ouvrir,terminer(){drapeau=true;ouvrir(false)},stop(){
   document.removeEventListener('visibilitychange',annuleAppui);
   taille.disconnect();annuleAppui();finGeste()
 }}
}
