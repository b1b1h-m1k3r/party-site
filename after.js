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
start();

// Casting, playing by itself, and sound
{const f=$('#cast'),inp=$('#who'),B=document.body;const put=n=>{n=(n||'').replace(/\s+/g,' ').trim().slice(0,24);window.STAR=n;try{n?localStorage.setItem('n',n):localStorage.removeItem('n')}catch(e){}
  for(const s of document.querySelectorAll('[data-y]')){s.dataset.o=s.dataset.o||s.innerHTML;if(n){s.textContent='';const parts=s.dataset.y.split('{N}');parts.forEach((p,i)=>{if(i)s.append(n);const m=p.split(/<\/?i>/);m.forEach((q,j)=>{if(j%2){const e=document.createElement('i');e.textContent=q;s.append(e)}else s.append(q)})})}else s.innerHTML=s.dataset.o}
  $('#cn').textContent=n||'You';$('#role').href=WA(n?`Hi Habib, it’s ${n}. I’m taking the part. See you at Uluwatu Vice!`:'Hi Habib, I’m taking the part. See you at Uluwatu Vice! It’s ');E&&FILM.setName&&FILM.setName(n)};
 let n='';try{n=localStorage.getItem('n')||''}catch(e){}const m=/[#&]for=([^&]+)/.exec(location.hash);if(m)try{n=decodeURIComponent(m[1])}catch(e){}window.STAR=n;inp.value=n;const ready=setInterval(()=>{if(B.classList.contains('up')||B.classList.contains('nogl')){clearInterval(ready);put(inp.value)}},60);
 // the film plays on its own until you touch it
 let on=false,at=0,lt=0;const set=v=>{on=v&&!calm;B.classList.toggle('playing',on);if(on){at=scrollY;lt=performance.now();requestAnimationFrame(step)}};
 const step=now=>{if(!on)return;const d=Math.min(60,now-lt);lt=now;at+=d/1000*unit*(u<4?.42:.30);const end=film.offsetTop+FILM.len*unit+innerHeight*.55;if(at>=end)return set(false);scrollTo(0,at);requestAnimationFrame(step)};
 for(const e of['wheel','touchmove','keydown'])addEventListener(e,x=>{if(on&&!(e=='keydown'&&x.target.closest&&x.target.closest('.ctl')))set(false)},{passive:true});addEventListener('click',x=>{if(on&&x.target.closest('a'))set(false)});
 $('#ply').onclick=()=>set(!on);if(calm)$('#ply').hidden=true;
 f.addEventListener('submit',e=>{e.preventDefault();inp.blur();put(inp.value);setTimeout(()=>{measure();if(calm)scrollTo(0,film.offsetTop+unit*1.0);else set(true)},120)});
 $('#recast').onclick=()=>{put('');inp.value='';scrollTo({top:0,behavior:'instant'});setTimeout(()=>inp.focus({preventScroll:true}),60)};
 // the music starts muffled, as if you were still outside, and opens up with the gate
 let ac,gain,lp,src,play=false;const sb=$('#snd');const tune=()=>{if(!ac)return;const a=sm(10.0,10.7,u),z=sm(14.3,15.4,u),out=film.getBoundingClientRect().bottom<innerHeight*.2;const T=ac.currentTime;lp.frequency.setTargetAtTime(out?500:mx(260*Math.pow(70,a),900,z),T,.12);gain.gain.setTargetAtTime(!play||document.hidden?0:out?.10:mx(mx(.42,.75,a),.4,z),T,.15)};
 sb.onclick=async()=>{play=!play;sb.setAttribute('aria-pressed',play);if(!ac){try{ac=new(window.AudioContext||webkitAudioContext)();await ac.resume();await new Promise((r,x)=>{const s=document.createElement('script');s.src='sound.js';s.onload=r;s.onerror=x;document.head.append(s)});const b=Uint8Array.from(atob(SOUND),c=>c.charCodeAt(0));const buf=await ac.decodeAudioData(b.buffer);gain=ac.createGain();gain.gain.value=0;lp=ac.createBiquadFilter();lp.type='lowpass';src=ac.createBufferSource();src.buffer=buf;src.loop=true;src.connect(lp).connect(gain).connect(ac.destination);src.start();setInterval(tune,120)}catch(e){play=false;sb.hidden=true;console.log('no sound',e.message)}}else ac.resume();tune()};
 document.addEventListener('visibilitychange',()=>ac&&(document.hidden?ac.suspend():play&&ac.resume()))}
