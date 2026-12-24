/* La tour du matin. Le jeu, le départ et les souvenirs partagent une construction. */
function matinee(early=0){
 return {early,decided:false,dress:false,ate:false,free:0,end:false,tour:nouvelleTour(),souvenirs:[]}
}
function tempsPourJouer(m){return [6,3,0][m.early]-m.free}
function retourBriques(m,n){
 // Le retour ne fabrique pas une cinquième brique. On conserve les deux
 // instants réellement vécus jusqu'à un nouveau départ au réveil.
 if(!m.souvenirs[n])return null;
 const suite=matinee(n);
 suite.souvenirs=m.souvenirs.slice();
 suite.tour=copieTour(suite.souvenirs[n]);
 return suite
}
function eveil(){
 tableau(32,'sommeil');
 [0,.16,.53].forEach(t=>tone(1350,t,.16,.013,2250));
 recit(['lever'],()=>{
   $('.jour').dataset.scene='rêve';$('.jour').dataset.image=24;
   $('.decor').insertAdjacentHTML('beforeend',art(24));
   recit(['reveCapitaine'],()=>{
     $('.jour').dataset.scene='réveil';$('.jour').dataset.image=33;
     $('.decor').insertAdjacentHTML('beforeend',art(33));
     sound('ready');
     recit(['reveil'],()=>interruption(0,true))
   })
 })
}
const soleilMatin='<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="#ffb01c" stroke="#d76a21" stroke-width="4" stroke-linejoin="round"><path d="M50 4 60 22 80 13 78 35 97 41 82 56 94 74 71 74 67 96 50 82 33 96 29 74 6 74 18 56 3 41 22 35 20 13 40 22Z"/><circle cx="50" cy="50" r="29" fill="#ffdc49"/><path d="M32 43Q38 32 48 32" stroke="#fff9a4" stroke-width="7" stroke-linecap="round" fill="none"/></g></svg>';
const montreMatin='<svg viewBox="0 0 100 100" aria-hidden="true"><g stroke="#784123" stroke-width="4" stroke-linejoin="round"><circle cx="50" cy="14" r="11" fill="none"/><circle cx="50" cy="56" r="39" fill="#ffb921"/><circle cx="50" cy="56" r="31" fill="#fff3cd"/><path d="M50 33V55L68 62" fill="none" stroke="#143f46" stroke-linecap="round" stroke-width="7"/><circle cx="50" cy="56" r="4" fill="#ed5d24"/></g></svg>';
const pattesMatin='<svg viewBox="0 0 100 100" aria-hidden="true" fill="#154e59">'+[0,1].map(i=>'<g transform="translate('+(i?72:31)+' '+(i?28:60)+') rotate(38) scale(.8)"><ellipse cx="-18" cy="-10" rx="7" ry="10"/><ellipse cy="-19" rx="8" ry="11"/><ellipse cx="18" cy="-10" rx="7" ry="10"/><path d="M0 -3C-14 -3 -28 19 -20 26Q-16 31 0 27Q16 31 20 26C28 19 14 -3 0 -3"/></g>').join('')+'</svg>';
function planSVG(m,mini=false) {
 // Les mêmes coordonnées dessinent les routes et placent leurs étapes.
 // On part du soleil en bas à droite, puis on lit la journée en remontant.
 const depart=[303,381,'depart'];
 const maman=[103,322,'maman','C212 408 142 369'];
 const montre=[251,289,'montre','Q214 317'];
 const premier=[depart,maman];
 const encore=[[177,324,'tour','Q149 327'],montre];
 const branches=[
   [[61,266,'habitCarte','Q78 296'],[44,227,'bol','Q50 248'],[44,188,'bonus','Q42 205'],[49,148,'bonus'],[55,79,'arrivee']],
   [[208,236,'habitCarte','Q227 268'],[185,193,'bol','Q191 216'],[180,149,'bonus','Q180 173'],[180,79,'arrivee']],
   [[288,236,'tour','Q273 266'],[302,194,'habitCarte','Q299 215'],[303,150,'bol'],[304,79,'arrivee']]
 ];
 const simulation=m.preview!=null;
 const ligne=m.preview??(m.end||m.decided||m.early===2?m.early:-1);
 const suite=ligne<0?[]:branches[ligne];
 const jusquALaMontre=(ligne<0?m.early:ligne)>0;
 let nb=suite.length;
 if(ligne>=0&&!simulation&&!m.end){
   // Avant l'arrivée, l'itinéraire s'arrête à la dernière étape jouée.
   if(!m.dress)nb=1;
   else if(!m.ate||!m.free)nb=suite.findIndex(e=>e[2]==='bol')+1;
   else nb=2+Math.ceil(m.free/3)
 }
 const chemin=[...premier,...(jusquALaMontre?encore:[]),...suite.slice(0,nb)];
 const trajet=points=>points.map(([x,y,,courbe],i)=>(i?(courbe?courbe+' ':'L'):'M')+x+' '+y).join('');
 const trace=trajet(chemin);
 const piste=(points,classe='')=>{
   const d=trajet(points);
   return '<path d="'+d+'" class="piste '+classe+'"/><path d="'+d+'" class="traverses '+classe+'"/>'
 };
 let html='<svg class="reseau" aria-hidden="true" viewBox="0 0 360 440" preserveAspectRatio="none" fill="none" stroke-linecap="round" stroke-linejoin="round">'+
   piste([...premier,...encore])+branches.map((branche,j)=>piste([j?montre:maman,...branche])).join('')+
   piste(chemin,simulation?'essai':'parcouru')+
   (mini?'':'<circle class="luciole" r="8"><animateMotion dur="3.3s" fill="freeze" path="'+trace+'"/></circle>')+'</svg>';
 function etape(point,contenu,classe,attributs=''){
   const [x,y]=point,tag=attributs?'button':'span';
   const rang=chemin.indexOf(point);
   const style='left:'+x/3.6+'%;top:'+y/4.4+'%';
   return '<'+tag+' '+attributs+' class="etape '+classe+(rang>=0?' fait':'')+'" style="'+style+'">'+contenu+'</'+tag+'>'
 }
 if(mini)return html+etape(chemin[chemin.length-1],'','ici');
 const retour=(id,nom)=>'data-retour="'+id+'" aria-label="'+nom+'"';
 const eclair='<span class="eclairRetour" aria-hidden="true">'+pouvoirIcone+'</span>';
 html+=etape(depart,soleilMatin,'depart',retour('soleil','Revenir au réveil'));
 // Un aperçu de fin ne suffit pas à débloquer une bifurcation.
 function choix(point,icone,n,nom){
   const classe=point[2];
   return m.souvenirs[n]
     ?etape(point,icone+eclair,classe,retour(n,nom))
     :etape(point,icone,classe+' eteinte')
 }
 html+=choix(maman,item(10),0,'Revenir à la demande de Maman');
 html+=choix(montre,montreMatin,1,'Revenir à la montre de Maman');
 const objets={habitCarte:item(0),bol:item(2),tour:emblemeBrique(1),bonus:emblemeBrique(3)};
 const repere=point=>etape(point,objets[point[2]],point[2]);
 html+=repere(encore[0]);
 const noms=['En bateau','En voiture','À pied'];
 const fins=['Capitaine à la barre','Sur le pont des voitures','À pied vers l’école'];
 branches.forEach((branche,j)=>{
   html+=branche.slice(0,-1).map(repere).join('');
   const fin=branche[branche.length-1];
   const portrait=chemin.includes(fin)&&!simulation?item(8,'iciMoka'):'';
   html+='<span class="nomFin" aria-hidden="true" style="left:'+fin[0]/3.6+'%">'+noms[j]+'</span>';
   html+=etape(fin,[roueMatin,autoMatin,pattesMatin][j]+portrait,'arrivee',
     'data-ligne="'+j+'" aria-label="Écouter le chemin. '+fins[j]+'"')
 });
 return html
}
