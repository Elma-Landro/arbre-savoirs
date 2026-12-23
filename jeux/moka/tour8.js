/* La demande de Maman interrompt la construction en cours. Les scènes
   changent, mais le bac, le sens et la position des pièces sont conservés. */
'use strict';
function interruption(n,avant=false){
 if(avant){jeuTour('debut');return}
 // Au retour dans le temps, on retrouve la demande ou l'avertissement.
 tableau(n?22:35,n?'montre':'demande');
 recit(n?['first2','second']:['demande','refusMoi'],choixTour)
}
function constructionApres(){
 tableau(41,'retrouvailles');
 recit([mat.early?'petiteTour':'grandeTour'],()=>jeuTour('apres'))
}

function choixTour(){
 const pic=mat.early?22:35;
 tableau(pic,'choix');
 const espace=$('.rum');
 espace.innerHTML='<div class="choixTour">'+
  '<div class="fondChoixTour">'+art(pic,mat.early?50:68,24)+'</div>'+matiere()+
  '<div class="cartesTour">'+
    '<button class="carteTour habillerMoka">'+sprite(0)+'<span>Je m’habille</span></button>'+
    '<button class="carteTour jouerEncore"><svg viewBox="-12 -152 174 168" aria-hidden="true">'+
      dessinBrique({m:0,c:0,r:0})+'<g transform="translate(25 -40)">'+dessinBrique({m:3,c:3,r:0})+'</g>'+
      '<rect x="25" y="-141" width="100" height="43" rx="8" stroke="#146865" stroke-width="5" stroke-dasharray="10 6" fill="none"/></svg>'+
      '<span>Je joue encore</span></button>'+
  '</div></div>';
 scene=stage=espace.querySelector('.choixTour');
 const tenue=scene.querySelector('.habillerMoka'),briques=scene.querySelector('.jouerEncore');
 function ecouter(k){
   cible8(k==='tenueCourt'?tenue:k==='trainCourt'?briques:null)
 }
 function choisir(b){
   if(tenue.disabled)return;
   tenue.disabled=briques.disabled=true;
   hush();repeat=null;cible8(null);sparkle(b);
   if(b===briques){
     sound('tap');
     // Le temps ne change qu'à l'emboîtement de la brique, jamais au clic.
     jeuTour('encore');
   }else{
     sound('cloth');mat.decided=true;
     tableau(pic,'habillage');
     recit(['responsable','auBol'],chambre)
   }
 }
 action(tenue,()=>choisir(tenue));
 action(briques,()=>choisir(briques));
 consigne(mat.early?['etToi']:['tenueCourt','trainCourt','etToi'],null,ecouter,'Et toi,\ntu fais quoi\u00a0?')
}

function jeuTour(mode){
 const libre=mode==='libre',apres=mode==='apres',debut=mode==='debut';
 const tour=libre?(mat.atelier??=copieTour(mat.tour)):mat.tour;
 const dejaPosees=mat.free;
 tableau(libre?43:apres?41:34,libre?'atelier':apres?'suite-tour':debut?'briques':'encore');
 $('.rum').innerHTML='<div class="atelierMoka"></div>';
 const bac=scene=stage=$('.atelierMoka');
 const jeu=monterAtelier(bac,tour,{onPose,onRecommence,libre});
 stopJeu=jeu.stop;
 if(libre){
   const retour=document.createElement('button');
   retour.className='outilTour cheminsTour';
   retour.setAttribute('aria-label','Revenir aux chemins du matin');
   retour.innerHTML='<svg viewBox="0 0 42 42" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none" aria-hidden="true"><path d="M37 22H6L20 8M6 22 20 36"/></svg>';
   $('.bande').hidden=true;
   bac.append(retour);
   action(retour,()=>{tableau(38,'éclair');carteMatin()})
 }else majMer();

 function expliquer(){
   if(libre){
     consigne(['atelier','retourAtelier'],null,k=>cible8(k==='retourAtelier'?bac.querySelector('.cheminsTour'):null),
       'Agrandis ta tour comme tu veux\u00a0!')
   }else if(apres){
     consigne(['aideTour'],null,null,'Continue ta tour jusqu’aux nuages\u00a0!')
   }else if(debut){
     consigne(['premierJeu'],null,null,'Fais une tour jusqu’aux nuages\u00a0!')
   }else{
     consigne(['trainCourt'],null,null,'Pose encore une brique\u00a0!')
   }
 }
 function onRecommence(){
   // Seule la phase en cours est remise à zéro. Les choix en pyjama,
   // les souvenirs et les autres fins découvertes restent intacts.
   if(apres){mat.free=dejaPosees;majMer()}
   expliquer()
 }
 function suspendre(){
   jeu.ouvrir(false);hush();repeat=null
 }
 function onPose(nb){
   cible8(null);
   if(libre)return;
   if(debut){
     if(nb===2)consigne(['plaisir'],null,null,'Fais une tour jusqu’aux nuages\u00a0!');
     if(nb===4){
       suspendre();mat.souvenirs[0]=copieTour(tour);
       apart(520,()=>{
         [0,.21].forEach(t=>tone(204,t,.14,.065,110,'triangle'));
         tableau(35,'demande');
         recit(['coucou','demande','siTot','refusMoi'],choixTour)
       })
     }
   }else if(apres){
     mat.free++;majMer();
     const reste=tempsPourJouer(mat);
     if(reste===1){sound('bell');consigne(['derniereBrique'])}
     if(reste===0){
       hush();repeat=null;jeu.terminer();
       apart(650,()=>{
         tableau(42,'drapeau');sound('ready');recit(['drapeau'],cartable)
       })
     }
   }else{
     suspendre();mat.early++;majMer();
     if(mat.early===1){
       mat.souvenirs[1]=copieTour(tour);
       apart(920,()=>{
         tableau(34,'rallonge');
         recit(['rallonge'],()=>{
           tableau(22,'montre');
           recit(['first','first2','second'],choixTour)
         })
       })
     }else{
       mat.decided=true;sirene();
       apart(2150,orage)
     }
   }
 }
 jeu.ouvrir(true);expliquer();
 if(debut){
   apart(8300,()=>{if(!tour.pieces.length&&!sequence)consigne(['aideTour'])});
   apart(16600,()=>{
     if(tour.pieces.length<2&&!sequence){
       consigne(['pivote'],()=>cible8(null),()=>cible8(bac.querySelector('.pivotBrique')))
     }
   })
 }
}
