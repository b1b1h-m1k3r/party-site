// Photos: tap one, swipe through the rest
{const view=$('#view'),tr=$('.tr'),figs=[...tr.children],nr=$('#nr');let at=0;
const load=i=>{for(const f of [figs[i],figs[i+1],figs[i-1]])if(f){const m=f.firstChild;if(!m.src)m.src=m.dataset.src}};
const setAt=i=>{at=i;nr.textContent=(i+1)+' / '+figs.length;load(i)},go=(i,b)=>{i=cl(i,0,figs.length-1);load(i);tr.scrollTo({left:i*tr.clientWidth,behavior:b||'smooth'})};
document.querySelectorAll('[data-i]').forEach(b=>b.addEventListener('click',()=>{view.showModal();document.documentElement.style.overflow='hidden';setAt(+b.dataset.i);go(+b.dataset.i,'instant')}));
tr.addEventListener('scroll',()=>{const i=Math.round(tr.scrollLeft/tr.clientWidth);if(i!=at)setAt(i)},{passive:true});
view.addEventListener('close',()=>{document.documentElement.style.overflow=''});$('#x').onclick=()=>view.close();$('#pv').onclick=()=>go(at-1);$('#nx').onclick=()=>go(at+1);
view.addEventListener('keydown',e=>{if(e.key=='ArrowRight'){e.preventDefault();go(at+1)}if(e.key=='ArrowLeft'){e.preventDefault();go(at-1)}});
for(const r of document.querySelectorAll('.reel'))for(const b of r.previousElementSibling.querySelectorAll('button'))b.onclick=()=>r.scrollBy({left:b.dataset.d*r.clientWidth*.8,behavior:calm?'auto':'smooth'})}
// Vice licence: the same name always gets the same one
const LIC=[['Name a cocktail after yourself','Order another one'],['Invent a dance and teach it to three people','Call it a classic'],['Speak only in song titles all night','Say “Don’t Stop Believin’”'],['Guard the door between the gardens and ask for a password','The password is habibi'],['Commentate the dance floor like a football match','Go to extra time'],['Get three people dancing who never dance','Make it four'],['Order for the whole table without asking','Say it was tradition'],['Introduce two people who should have met years ago','Take all the credit'],['Swim in whatever you arrived in','Say it was planned'],['Claim the best sofa until sunrise','Hold a referendum'],['Toast to something completely made up','Raise the glass higher'],['Give everybody here a new nickname','Give yourself a better one'],['Request the same song twice','Say it’s a remix'],['Tell one story that is only half true','Tell the other half']];
const licOf=n=>{let h=7;for(const c of n.toLowerCase())h=(h*31+c.codePointAt(0))>>>0;const [p,c]=LIC[h%LIC.length];return{p,c,no:100+h%900}};
const WA=t=>'https://wa.me/4917647588333?text='+encodeURIComponent(t);
{const f=$('#mk'),r=$('#res'),inp=$('#nm');if(f){const show=(n,jump)=>{const l=licOf(n);$('#rn').textContent=n;$('#rn').style.fontSize=n.length>16?'36px':n.length>10?'48px':'';$('#rp').textContent=l.p;$('#rc').textContent=l.c;$('#rno').textContent='VICE LICENCE No. '+l.no;$('#send').href=WA(`Hi Habib, it’s ${n}. I’m in for Uluwatu Vice! My licence says I’m allowed to: ${l.p.toLowerCase()}.`);f.hidden=true;r.hidden=false;if(jump)r.focus({preventScroll:true})};
f.addEventListener('submit',e=>{e.preventDefault();const n=inp.value.trim();if(n)show(n,1)});$('#again').onclick=()=>{r.hidden=true;f.hidden=false;inp.value='';inp.focus()};window.licence=show}}
// The note's serial number follows the lead's name, like the printed cards
{const cn=$('#cn'),sn=document.querySelectorAll('.cred .sn');if(cn&&sn.length){const fit=()=>{cn.style.fontSize='';let z=parseFloat(getComputedStyle(cn).fontSize);while(cn.scrollWidth>cn.clientWidth+1&&z>28){z-=3;cn.style.fontSize=z+'px'}};addEventListener('resize',fit);document.fonts&&document.fonts.ready.then(fit);
 const set=()=>{fit();const n=cn.textContent.trim();let h=7;for(const c of n.toLowerCase())h=(h*31+c.codePointAt(0))>>>0;const t='UV '+(window.noteOf?noteOf(n=='You'?'':n).no:'000')+' 2027';for(const e of sn)e.textContent=t};set();new MutationObserver(set).observe(cn,{childList:true,characterData:true,subtree:true})}}
// Once the film is over, the two buttons up top come back
{const f=$('.film');if(f&&'IntersectionObserver'in window)new IntersectionObserver(([e])=>document.body.classList.toggle('pg',!e.isIntersecting&&e.boundingClientRect.top<0),{rootMargin:'-60px 0px -40% 0px'}).observe(f)}
// Phones: one caption line under each reel, for the photo that is in view
for(const r of document.querySelectorAll('.reel')){const c=r.nextElementSibling,bs=[...r.children];if(!c||!c.classList.contains('rc'))continue;let k=-1;
 const upd=()=>{const s=bs[0].offsetWidth+parseFloat(getComputedStyle(r).columnGap||10);const i=Math.max(0,Math.min(bs.length-1,Math.round(r.scrollLeft/s)));if(i==k)return;k=i;c.replaceChildren(...bs[i].querySelector('span').cloneNode(true).childNodes)};
 r.addEventListener('scroll',upd,{passive:true});addEventListener('resize',()=>{k=-1;upd()});upd()}
start();

// Casting, playing by itself, and sound
{const f=$('#cast'),inp=$('#who'),B=document.body;const put=n=>{n=(n||'').replace(/\s+/g,' ').trim().slice(0,24);window.STAR=n;try{n?localStorage.setItem('n',n):localStorage.removeItem('n')}catch(e){}
  for(const s of document.querySelectorAll('[data-y]')){s.dataset.o=s.dataset.o||s.innerHTML;if(n){s.textContent='';const parts=s.dataset.y.split('{N}');parts.forEach((p,i)=>{if(i)s.append(n);const m=p.split(/<\/?i>/);m.forEach((q,j)=>{if(j%2){const e=document.createElement('i');e.textContent=q;s.append(e)}else s.append(q)})})}else s.innerHTML=s.dataset.o}
  $('#cn').textContent=n||'You';for(const r of document.querySelectorAll('#role,[data-role]'))r.href=WA(n?`Hi Habib, it’s ${n}. I’m taking the part. See you at Uluwatu Vice!`:'Hi Habib, I’m taking the part. See you at Uluwatu Vice! It’s ');for(const a of document.querySelectorAll('a[href*="wa.me"]')){a.dataset.h=a.dataset.h||a.getAttribute('href');const tail=encodeURIComponent('It’s ');if(!a.matches('#role,[data-role]')&&a.dataset.h.endsWith(tail))a.href=n?a.dataset.h+encodeURIComponent(n+'.'):a.dataset.h}E&&FILM.setName&&FILM.setName(n)};
 window.typed=n=>put(n);let n='';try{n=localStorage.getItem('n')||''}catch(e){}const m=/[#&]for=([^&]+)/.exec(location.hash);if(m)try{n=decodeURIComponent(m[1])}catch(e){}window.STAR=n;inp.value=n;const ready=setInterval(()=>{if(B.classList.contains('up')||B.classList.contains('nogl')){clearInterval(ready);put(inp.value)}},60);
 // the film plays on its own until you touch it
 let on=false,at=0,lt=0;const set=v=>{on=v&&!calm;B.classList.toggle('playing',on);if(on){at=scrollY;lt=performance.now();requestAnimationFrame(step)}};
 const step=now=>{if(!on)return;const d=Math.min(60,now-lt);lt=now;at+=d/1000*unit*window.paceOf(u);const end=film.offsetTop+FILM.S*unit-1;if(at>=end)return set(false);scrollTo(0,at);requestAnimationFrame(step)};
 for(const e of['wheel','touchmove','keydown'])addEventListener(e,x=>{if(on&&!(e=='keydown'&&x.target.closest&&x.target.closest('.ctl')))set(false)},{passive:true});addEventListener('click',x=>{if(on&&x.target.closest('a'))set(false)});
 $('#ply').onclick=()=>set(!on);if(calm)$('#ply').hidden=true;
 f.addEventListener('submit',e=>{e.preventDefault();inp.blur();put(inp.value);setTimeout(()=>{measure();if(calm)scrollTo(0,film.offsetTop+unit*1.4);else set(true)},120)});
 $('#recast').onclick=()=>{put('');inp.value='';scrollTo({top:film.offsetTop,behavior:'instant'});setTimeout(()=>inp.focus({preventScroll:true}),60)};
 // the music is always on. Phones only allow sound after a tap, so every tap tries until it plays
 const sb=$('#snd'),au=new Audio('snd/vice.mp3');au.loop=true;au.preload='auto';au.volume=.9;B.append(sb);let mute=false;try{mute=sessionStorage.getItem('mute')=='1'}catch(e){}
 const mark=()=>{sb.setAttribute('aria-pressed',!mute);sb.setAttribute('aria-label',mute?'Music off':'Music on')};mark();
 const start=()=>{if(mute||document.hidden||!au.paused)return;const p=au.play();p&&p.catch(()=>{})};
 sb.onclick=e=>{e.stopPropagation();if(!mute&&au.paused)return start();mute=!mute;try{sessionStorage.setItem('mute',mute?'1':'0')}catch(e){}mark();mute?au.pause():start()};
 for(const e of['pointerup','touchend','click','keydown'])addEventListener(e,x=>{if(!(x.target.closest&&x.target.closest('#snd')))start()},{passive:true,capture:true});
 document.addEventListener('visibilitychange',()=>document.hidden?au.pause():start());f.addEventListener('submit',start);start();
 if('mediaSession'in navigator&&window.MediaMetadata)try{navigator.mediaSession.metadata=new MediaMetadata({title:'Uluwatu Vice'})}catch(e){}
 window.snd=()=>({mute,au})}

{const i=$('#who'),z=()=>i.style.fontSize=i.value.length>12?Math.max(20,36*12.5/i.value.length)+'px':'';i.addEventListener('input',z);setInterval(z,400);let k;i.addEventListener('input',()=>{clearTimeout(k);k=setTimeout(()=>{window.typed&&typed(i.value)},140)})}
// how fast the film plays by itself: quick on the way, slow when somebody talks
{const free=u=>key([[0,.34],[.9,.23],[1.5,.23],[2.1,.46],[2.9,.30],[3.25,.17],[3.75,.17],[4.1,.40],[4.7,.21],[5.5,.21],[5.7,.17],[6.1,.17],[6.25,.20],[6.9,.20],[7.05,.16],[7.4,.16],[7.6,.34],[8.4,.30],[8.75,.15],[9.6,.15],[9.75,.17],[10.1,.17],[10.35,.32],[10.9,.20],[11.5,.19],[11.8,.16],[12.2,.16],[12.35,.13],[12.7,.13],[12.85,.18],[13.3,.18],[13.7,.50],[14.4,.50],[14.8,.16],[15.2,.16],[15.4,.17],[15.7,.17],[15.82,.13],[16.1,.13],[16.3,.36],[16.8,.26],[16.95,.17],[17.8,.17],[18,.24],[18.8,.42],[19.6,.30],[20,.12]],u);window.paceOf=u=>{const g=FILM.seg.find(g=>g[2]&&u>=g[0]-1e-6&&u<g[1]-1e-6);return g?g[2]/g[3]:free(u)}}
{const f=$('#fine');setInterval(()=>f.classList.toggle('on',u>19.45),120);
// your note as a picture for a story
$('#save').onclick=async()=>{const c=document.createElement('canvas');c.width=1080;c.height=1920;const x=c.getContext('2d'),d=noteOf(window.STAR||''),a=document.createElement('canvas');a.width=NW*NK;a.height=NH*NK;if(!window.STAR)d.name='You';noteFront(a.getContext('2d'),d,FILM.pic);
 const g=x.createLinearGradient(0,0,0,1920);[[0,'#0e1a2b'],[.45,'#4a1f63'],[.72,'#f0567f'],[1,'#ffb56b']].forEach(s=>g.addColorStop(...s));x.fillStyle=g;x.fillRect(0,0,1080,1920);x.strokeStyle='rgba(255,246,230,.13)';x.lineWidth=2.5;for(let k=0;k<12;k++){x.beginPath();for(let i=0;i<=720;i++){const q=i/720*TAU,r=900*(.55+.36*Math.cos(q*14+k*Math.PI/6))+108*Math.cos(q*28-k*.5);x.lineTo(540+r*Math.cos(q),960+r*Math.sin(q))}x.stroke()}
 bigText(x,'ULUWATU',540,400,fit(x,'ULUWATU','Limelight',400,880),'aq');bigText(x,'VICE',540,610,fit(x,'VICE','Limelight',260,600),'face');x.save();x.translate(540,985);x.rotate(-.07);x.shadowColor='rgba(8,12,26,.6)';x.shadowBlur=50;x.shadowOffsetY=26;x.drawImage(a,-505,-292,1010,1010*NH/NW);x.restore();
 scriptText(x,'1 AM till sunrise',540,1450,130,9,HOTC);nText(x,'FRIDAY 1 JANUARY 2027',540,1545,46,JOS,'#fff6e6',5);nText(x,'THE FLAMINGO MAFIA',540,1690,40,JOS,'#0e1a2b',7);
 const b=await new Promise(r=>c.toBlob(r,'image/jpeg',.93)),file=new File([b],'uluwatu-vice.jpg',{type:'image/jpeg'});if(navigator.canShare&&navigator.canShare({files:[file]})&&matchMedia('(pointer:coarse)').matches){try{await navigator.share({files:[file]});return}catch(e){if(e.name=='AbortError')return}}
 let v=$('.sv');if(!v){v=document.createElement('dialog');v.className='sv';v.innerHTML='<img alt="Your Vice Note"><p>Hold the picture to save it</p><button class="btn" type="button">Close</button>';document.body.append(v);v.querySelector('button').onclick=()=>v.close()}if(matchMedia('(pointer:fine)').matches)v.querySelector('p').innerHTML='<a class="btn" download="uluwatu-vice.jpg">Download</a>';const s=URL.createObjectURL(b);v.querySelector('img').src=s;const l=v.querySelector('a');if(l)l.href=s;v.showModal()}}

// Finding your way: how far you are, an arrow that says there is more, and a menu once the film is over
{const B=document.body,cue=$('#cue'),bar=$('#bar i'),ply=$('#ply'),plan=$('#plan');
 const how=()=>{const h=document.documentElement.scrollHeight-innerHeight;bar.style.transform=`scaleX(${h>0?Math.min(1,scrollY/h):0})`};addEventListener('scroll',how,{passive:true});addEventListener('resize',how);how();
 const atEnd=()=>scrollY>=film.offsetTop+(FILM.S-.12)*unit;
 const next=()=>plan.scrollIntoView({behavior:calm?'auto':'smooth'});
 cue.onclick=()=>{if(atEnd())next();else if(calm)scrollBy(0,innerHeight*.8);else if(!B.classList.contains('playing'))ply.click()};
 // the film doesn't stop at its last picture: it goes on to the plan, unless somebody is holding the page
 let was=false;new MutationObserver(()=>{const p=B.classList.contains('playing');if(was&&!p&&atEnd()){const y=scrollY;setTimeout(()=>{if(Math.abs(scrollY-y)<3&&!B.classList.contains('playing'))next()},500)}was=p}).observe(B,{attributes:true,attributeFilter:['class']});
 const ls=[...document.querySelectorAll('#nav a')],ts=ls.map(a=>$(a.getAttribute('href')));let cur=-2;
 const mark=()=>{let k=-1;ts.forEach((t,i)=>{const r=t.getBoundingClientRect();if(r.top<innerHeight*.45)k=i});if(k==ls.length-1&&ts[k].getBoundingClientRect().bottom<innerHeight*.3)k=-1;if(k!=cur){cur=k;ls.forEach((a,i)=>i==k?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'))}};addEventListener('scroll',mark,{passive:true});mark();
 const T=e=>/^(text|tel|search|)$/.test(e.target.type||'x')&&e.target.matches('input');addEventListener('focusin',e=>T(e)&&B.classList.add('typing'));addEventListener('focusout',()=>B.classList.remove('typing'))}
// opened right at the guest list (/join): stay on it while the fonts and pictures settle
if(location.hash=='#in'){let free=false;for(const e of['touchstart','wheel','pointerdown','keydown'])addEventListener(e,()=>free=true,{passive:true,once:true});const hold=()=>{if(!free)$('#in').scrollIntoView({behavior:'instant'})};hold();document.fonts.ready.then(hold);addEventListener('load',hold);for(const t of[300,900,1800])setTimeout(hold,t)}
