'use strict';
const $=q=>document.querySelector(q);
const view=$('#view'), tools=$('#tools');
const icons={
 sound:'<path d="M5 13h6l7-6v22l-7-6H5Z" fill="currentColor"/><path d="M23 12q6 6 0 12M28 7q11 11 0 22"/>',
 mute:'<path d="M5 13h6l7-6v22l-7-6H5Z" fill="currentColor"/><path d="m23 13 10 10M33 13 23 23"/>',
 full:'<path d="M5 14V6h9M22 6h9v8M31 22v8h-9M14 30H5v-8"/>',
 small:'<path d="M6 14h8V6M22 6v8h8M30 22h-8v8M14 30v-8H6"/>',
 home:'<path d="M3 17 18 5l15 12M7 16v14h8V20h6v10h8V16"/>',
 book:'<path d="M18 10Q11 5 3 8v20q9-3 15 2 6-5 15-2V8q-8-3-15 2v20Z"/>',
 play:'<path d="M8 5Q8 1 12 3L32 16Q35 18 32 20L12 33Q8 35 8 31Z" fill="currentColor"/>',
 listen:'<path d="M6 21v-4a12 12 0 0 1 24 0v4M6 19h5v10H8q-3 0-3-3v-4q0-3 1-3ZM30 19h-5v10h3q3 0 3-3v-4q0-3-1-3Z"/>'
};
function svg(icon){return '<svg viewBox="0 0 36 36" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.9" stroke-linecap="round" stroke-linejoin="round">'+icons[icon]+'</svg>'}
const item=(i,add='')=>'<span class="ico '+add+'" aria-hidden="true" style="--ix:'+((i%4)*100/3)+'%;--iy:'+(Math.floor(i/4)*100/3)+'%"></span>';
const round=(id,label,icon,add='')=>'<button class="round '+add+'" id="'+id+'" aria-label="'+label+'" title="'+label+'">'+svg(icon)+'</button>';
const artNames=['morning','breakfast','storm','parents','extras','tenues','boat2','kitchen2','aube','hublot','famille'];
const descriptions=[
"Moka se réveille. Sa tenue et son train l’attendent.", "Moka joue en pyjama. Maman passe la tête par la porte.", "Un gant sur la tête, Moka fait rire Papa.", "Moka a enfilé sa tenue jaune et sa cape rouge.",
"Le petit déjeuner attend Moka et Maman.", "Papa a une drôle de moustache de lait.", "La famille se dépêche pour partir.", "La famille marche vers l’école près du port.",
"Maman tient à sa cape. Moka est déçu.", "Les poings de Moka font des étincelles. Les coussins volent.", "Moka souffle sur une plume.", "Maman et Moka font une tour de coussins.",
"La voix de Papa tonne. Moka se bouche les oreilles.", "Papa s’accroupit pour écouter Moka.", "Le vent de Maman emporte les coussins.", "Moka serre son petit train contre lui.", "Papa garde ses lunettes de vol.", "Moka joue tout seul avec son train.", "Tous les trois construisent une gare en coussins.", "Le phare près du port."
];
function art(n,focus=50,y=42){
 return '<div class="art" role="img" aria-label="'+(descriptions[n]||legende[n-20]||'')+'" style="background-image:url('+artNames[Math.floor(n/4)]+'.webp);--x:'+(n%2?99.77:.23)+'%;--y:'+(n%4>=2?99.77:.23)+'%;--pos:'+focus+'%;--up:'+y+'%"></div>';
}
let soundOn=true,ctx,utter,epoch=0,cleanup=null,repeat=null,id='',state={},locked=false;
function enableSound(){
 if(!soundOn)return;
 try{const Audio=window.AudioContext||window.webkitAudioContext;if(!ctx&&Audio)ctx=new Audio();if(ctx?.state==='suspended')ctx.resume().catch(()=>{})}catch{}
}
function tone(hz,when,len=.16,vol=.035,end=hz,kind='sine'){
 if(!ctx||ctx.state!=='running'||!soundOn)return;
 const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+when;
 o.type=kind;o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(end,t+len);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+Math.min(.032,len*.22));g.gain.exponentialRampToValueAtTime(.0001,t+len);
 o.connect(g);g.connect(ctx.destination);o.start(t);o.stop(t+len+.01);
}
function sound(type='tap'){
 if(!soundOn)return;
 if(type==='train'){[390,490,580].forEach(f=>{tone(f,0,.4,.029,f*1.1,'triangle');tone(f,.34,.65,.029,f*1.14,'triangle')});return}
 if(type==='bell'){[870,1305,2230].forEach((f,i)=>tone(f,0,1.1,.063/(i+1)));return}
 if(type==='boom'){tone(131,0,.46,.085,45,'triangle');tone(78,.07,.45,.06,42);return}
 if(type==='air'){tone(338,0,.65,.03,792);tone(663,.2,.77,.024,1102);return}
 const notes={tap:[550,740],start:[392,494,587,784],ready:[523,660,784],end:[523,659,784,1046],cloth:[300,493],laugh:[723,490,740]}[type]||[554];
 notes.forEach((f,i)=>tone(f,i*(type==='tap'?.043:.105),type==='tap'?.13:.36,.044,f*1.022,'triangle'));
}
function replay(){if(!soundOn){soundOn=true;toolbar()}enableSound();repeat?.()}
function burst(x,y,n=11){
 for(let i=0;i<n;i++){
   const a=Math.PI*2*i/n, d=32+Math.random()*65,el=document.createElement('i');
   el.className='glitter';el.style.cssText='left:'+x+'px;top:'+y+'px;--x:'+Math.cos(a)*d+'px;--y:'+Math.sin(a)*d+'px;background:'+['#ffdc59','#fff2ab','#ff9045'][i%3]+';animation:burst .66s ease-out both';
   $('#fx').append(el);setTimeout(()=>el.remove(),720)
 }
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)hush();else if(repeat)repeat()});
function home(){
 let stars=[[5,31],[34,66],[39,48],[53,25],[75,72],[92,56],[81,33],[36,16],[22,76],[58,68]].map(([x,y],j)=>'<i aria-hidden="true" class="glitter" style="left:'+x+'%;top:'+y+'%;--delay:-'+(j*.73)+'s"></i>').join('');
 display('cover','<section class="screen home"><div class="cover" role="img" aria-label="Moka, Papa et Maman volent ensemble au-dessus du port."></div>'+stars+'<div class="launch">'+$('#logo').innerHTML+'<button class="play" id="start">'+svg('play')+'Jouer</button></div></section>');
 $('#start').onclick=e=>{enableSound();sound('start');burst(e.clientX,e.clientY);menu()};
}
const chapters=[
 ['La tour du matin',34,7,'wake',50],
 ['Papa et maman disent toujours non !',9,12,'refuse',37],
 ['À toi la cape !',18,5,'switch',49]
];
function begin(i){if(i===0){departMatin();return}state={chapter:i,earlies:0,dressed:false,ate:false,free:0,role:null,power:false};go(chapters[i][3])}
const whoNames={8:'Moka',9:'Papa Tonnerre',10:'Maman Rafale',14:'Le matin',11:'Tous ensemble',6:'La plume',12:'À toi de jouer',7:'La tour',1:'Le petit train',3:'Super-force',13:'Coup de vent',15:'À toi la cape !'};
home();
charger8("icons","aube","storm","extras","props2","fenetre",...artNames);
