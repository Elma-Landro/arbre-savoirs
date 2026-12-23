/* La tour du matin. Le jeu, le départ et les souvenirs partagent une construction. */
function matinee(early=0){
 return {early,decided:false,dress:false,ate:false,free:0,end:false,tour:nouvelleTour(),souvenirs:[]}
}
function tempsPourJouer(m){return [6,3,0][m.early]-m.free}
function retourBriques(m,n){
 const suite=matinee(n);
 suite.souvenirs=m.souvenirs.slice(0,n+1);
 suite.tour=copieTour(suite.souvenirs[n]||suite.souvenirs[0]);
 // La montre est aussi explorable si le premier choix avait été la tenue.
 if(n===1&&!suite.souvenirs[1]){
   emboiter(suite.tour,4);
   suite.souvenirs[1]=copieTour(suite.tour)
 }
 return suite
}
function eveil(){
 tableau(32,'sommeil');
 [0,.16,.53].forEach(t=>tone(1350,t,.16,.013,2250));
 recit(['lever'],()=>{
   $('.jour').dataset.scene='rêve';
   $('.decor').insertAdjacentHTML('beforeend',art(24));
   recit(['reveCapitaine'],()=>{
     $('.jour').dataset.scene='réveil';
     $('.decor').insertAdjacentHTML('beforeend',art(33));
     sound('ready');
     recit(['reveil'],()=>interruption(0,true))
   })
 })
}
function interruption(n,avant=false){jeuTour(avant?'debut':'choix')}
function constructionApres(){jeuTour('apres')}
function jeuTour(mode){
 const libre=mode==='libre',apres=mode==='apres';
 const pic=libre?43:apres?41:mode==='debut'?34:mat.early?22:35;
 tableau(pic,'briques');
 const section=$('.jour'), tour=libre?(mat.atelier??=copieTour(mat.tour)):mat.tour;
 $('.rum').innerHTML='<div class="chantier"><div class="vignette"><div class="decor">'+art(pic)+'</div></div>'+
 '<div class="vuePort" role="img" aria-label="Le bateau attend au port"><div class="decor">'+art(39)+'</div><div class="navette">'+sprite(8)+'</div></div>'+
 '<div class="atelierMoka"></div></div>';
 scene=stage=$('.chantier');
 const histoire=$('.vignette'),port=$('.vuePort'),bac=$('.atelierMoka'),navette=$('.navette');
 const marque=k=>{section.dataset.scene=k;$('#game').dataset.partie=k};
 const image=i=>{histoire.querySelector('.decor').innerHTML=art(i)};
 let phase=mode,hab=null;
 function deplacer(){
   const n=mat.early;
   const v=libre?38:n===2?124:apres?(n?64:38)+mat.free*(n?4:2.5):n?64:38;
   navette.style.left=v+'%';
   navette.style.scale=n===2&&!libre?'.58':n&&!libre?'.84':'1';
   port.setAttribute('aria-label',libre?'Le port après l’école':n===2?'Le bateau part sans Moka':n?'Le bateau va partir':'Le bateau attend au port');
   if(!libre)$('.bande').innerHTML=pendule()
 }
 function changer(k){phase=k;marque(k)}
 function arrivee(){
   changer('demande');jeu.ouvrir(false);hush();repeat=null;
   mat.souvenirs[0]=copieTour(tour);
   apart(520,()=>{
     [0,.21].forEach(t=>tone(204,t,.14,.065,110,'triangle'));
     image(35);
     recit(['coucou','demande','siTot','refusMoi'],choisir)
   })
 }
 function avertir(){
   changer('montre');image(22);
   recit(['first','first2','second'],choisir)
 }
 function choisir(){
   changer('choix');
   hab=document.createElement('button');
   hab.className='toucher tenue'+(mat.early?' bis':'');
   if(mat.early)hab.innerHTML=sprite(0);
   hab.setAttribute('aria-label','Laisser la tour et s’habiller');
   hab.disabled=true;histoire.append(hab);
   const rendreLaMain=()=>{
     if(phase!=='choix'||!hab.disabled)return;
     hab.disabled=false;jeu.ouvrir(true);hab.classList.add('propose')
   };
   const indice=k=>{
     if(phase!=='choix')return;
     hab.classList.toggle('montre',k==='tenueCourt');
     bac.classList.toggle('appel',k==='trainCourt');
     if(k==='tenueCourt'||k==='etToi')rendreLaMain()
   };
   function partir(){
     if(phase!=='choix'||hab.disabled)return;
     bac.classList.remove('appel');
     changer('habillage');hab.disabled=true;jeu.ouvrir(false);
     hab.classList.add('retenu');sparkle(hab);
     mat.decided=true;recit(['responsable','auBol'],chambre)
   }
   action(hab,partir);
   // La tenue et les briques sont disponibles dès que la consigne est donnée.
   if(pouvoirConnu||mat.early)rendreLaMain();
   recit(mat.early?['etToi']:['tenueCourt','trainCourt','etToi'],rendreLaMain,indice)
 }
 function onPose(nb){
   if(libre)return;
   if(phase==='debut'){
     if(nb===2)recit(['plaisir']);
     if(nb===4)arrivee();
     return
   }
   if(phase==='choix'){
     changer('encore');hab.remove();bac.classList.remove('appel');jeu.ouvrir(false);
     mat.early++;deplacer();sparkle(navette);
     if(mat.early===1){
       mat.souvenirs[1]=copieTour(tour);
       recit(['rallonge'],avertir)
     }else{
       mat.decided=true;hush();repeat=null;sirene();
       port.classList.add('loin');
       apart(2150,orage)
     }
     return
   }
   if(phase==='apres'){
     mat.free++;deplacer();
     const reste=tempsPourJouer(mat);
     if(reste===1){sound('bell');recit(['derniereBrique'])}
     if(reste===0){
       changer('drapeau');jeu.terminer();
       apart(450,()=>{image(42);sound('ready');recit(['drapeau'],cartable)})
     }
   }
 }
 const jeu=monterAtelier(bac,tour,{onPose,libre});
 stopJeu=jeu.stop;
 deplacer();
 if(libre){
   marque('atelier');port.hidden=true;
   $('.bande').innerHTML='<button class="retourJeu" aria-label="Revenir aux chemins du matin"><svg viewBox="0 0 42 42" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none" aria-hidden="true"><path d="M37 22H6L20 8M6 22 20 36"/></svg></button>';
   action($('.retourJeu'),()=>{tableau(38,'éclair');carteMatin()});
   jeu.ouvrir(true);recit(['atelier','retourAtelier']);return
 }
 if(apres){
   marque('suite-tour');
   recit([mat.early?'petiteTour':'grandeTour']);
   jeu.ouvrir(true);return
 }
 if(mode==='debut'){
   jeu.ouvrir(true);
   recit(['premierJeu']);
   apart(8300,()=>{if(!tour.pieces.length&&phase==='debut'&&!sequence)recit(['aideTour'])});
   apart(16600,()=>{if(tour.pieces.length<2&&phase==='debut'&&!sequence)recit(['pivote'])})
 }else{
   marque(mat.early?'montre':'demande');
   recit(mat.early?['first2','second']:['demande','refusMoi'],choisir)
 }
}


/* Chaque segment va du passé (à gauche) au futur (à droite).
   Les petits points avancent avec Moka, les trois tracés ont les mêmes repères. */
const soleilMatin='<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="#ffb01c" stroke="#d76a21" stroke-width="4" stroke-linejoin="round"><path d="M50 4 60 22 80 13 78 35 97 41 82 56 94 74 71 74 67 96 50 82 33 96 29 74 6 74 18 56 3 41 22 35 20 13 40 22Z"/><circle cx="50" cy="50" r="29" fill="#ffdc49"/><path d="M32 43Q38 32 48 32" stroke="#fff9a4" stroke-width="7" stroke-linecap="round" fill="none"/></g></svg>';
const montreMatin='<svg viewBox="0 0 100 100" aria-hidden="true"><g stroke="#784123" stroke-width="4" stroke-linejoin="round"><circle cx="50" cy="14" r="11" fill="none"/><circle cx="50" cy="56" r="39" fill="#ffb921"/><circle cx="50" cy="56" r="31" fill="#fff3cd"/><path d="M50 33V55L68 62" fill="none" stroke="#143f46" stroke-linecap="round" stroke-width="7"/><circle cx="50" cy="56" r="4" fill="#ed5d24"/></g></svg>';
const pattesMatin='<svg viewBox="0 0 100 100" aria-hidden="true" fill="#154e59">'+[0,1].map(i=>'<g transform="translate('+(i?72:31)+' '+(i?28:60)+') rotate(38) scale(.8)"><ellipse cx="-18" cy="-10" rx="7" ry="10"/><ellipse cy="-19" rx="8" ry="11"/><ellipse cx="18" cy="-10" rx="7" ry="10"/><path d="M0 -3C-14 -3 -28 19 -20 26Q-16 31 0 27Q16 31 20 26C28 19 14 -3 0 -3"/></g>').join('')+'</svg>';
function planSVG(m,mini=false) {
 const n=m.early, choix=m.decided||n===2;
 const ligne=m.preview??(choix?n:-1), simulation=m.preview!=null;
 const fait=simulation||m.end;
 const gauche='M68 287H205', suite='H436';
 const routes=['C259 287 260 103 350 103H913','C490 287 491 244 551 244H913','C492 287 489 398 550 398H913'];
 const longs=[gauche+routes[0],gauche+suite+routes[1],gauche+suite+routes[2]];
 const y=[103,244,398],hab=[350,551,652],bol=[475,660,758];
 function position(){
   if(ligne<0)return n?436:205;
   if(fait)return 913;
   if(!m.dress)return n===2?550:hab[n];
   if(!m.ate||n===2||!m.free)return bol[n];
   return n?769:m.free<=3?608:752
 }
 const arret=position();
 const trace=ligne<0?gauche+(n?suite:''):longs[ligne].replace(/H913$/,'H'+arret);
 const dessin=(d,k)=>'<path d="'+d+'" class="piste '+k+'"/><path d="'+d+'" class="traverses '+k+'"/>';
 let rails='<svg class="reseau" aria-hidden="true" viewBox="0 0 1000 480" preserveAspectRatio="none" fill="none" stroke-linecap="round" stroke-linejoin="round">'+
   dessin(gauche+suite,'')+routes.map((r,j)=>dessin((j?'M436 287':'M205 287')+r,'')).join('')+
   dessin(trace,simulation?'essai':'parcouru')+
   '<path class="sens" d="M68 25H936m-22 -14 22 14-22 14"/>'+
   (mini?'':'<circle class="luciole" r="14"><animateMotion dur="3.3s" fill="freeze" path="'+trace+'"/></circle>')+'</svg>';
 function noeud(x,v,contenu,classe,attributes=''){
   const tag=attributes?'button':'span';
   return '<'+tag+' '+attributes+' class="etape '+classe+'" style="left:'+x/10+'%;top:'+v/4.8+'%">'+contenu+'</'+tag+'>'
 }
 if(mini){
   return rails+noeud(40+.92*arret,29+.88*(ligne<0?287:y[ligne]),'','ici')
 }
 const retour=(id,nom)=>'data-retour="'+id+'" aria-label="'+nom+'"';
 rails+=noeud(68,287,soleilMatin,'depart important',retour('soleil','Choisir le réveil'));
 rails+=noeud(205,287,item(10),'maman important',retour(0,'Choisir la demande de Maman'));
 rails+=noeud(321,287,emblemeBrique(1),'tour '+(ligne>0||ligne<0&&n?'fait':''));
 rails+=noeud(436,287,montreMatin,'montre important',retour(1,'Choisir la montre de Maman'));
 for(let j=0;j<3;j++){
   const statut=x=>ligne===j&&x<=arret?'fait':'';
   const station=(x,icon,cls='')=>noeud(x,y[j],icon,cls+' '+statut(x));
   if(j===2)rails+=station(550,emblemeBrique(1),'tour');
   rails+=station(hab[j],item(0))+station(bol[j],item(2));
   if(j!==2){
     const jeux=j?[769]:[608,752];
     rails+=jeux.map(x=>station(x,emblemeBrique(3),'bonus')).join('')
   }
   const label=['Capitaine à la barre','Sur le pont des voitures','À pied vers l’école'][j];
   rails+=noeud(913,y[j],[roueMatin,autoMatin,pattesMatin][j],'arrivee '+statut(913),'data-ligne="'+j+'" aria-label="Écouter le chemin. '+label+'"');
 }
 return rails;
}
