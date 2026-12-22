{
const d=document.documentElement;d.classList.add('js');
const rm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
requestAnimationFrame(()=>requestAnimationFrame(()=>d.classList.add('in')));
const $=(q,r=document)=>r.querySelector(q),$$=(q,r=document)=>[...r.querySelectorAll(q)];

/* clock */
const ck=$('#clock');
const tick=()=>{if(!ck)return;try{ck.textContent=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Lisbon',hour:'2-digit',minute:'2-digit'}).format(new Date())}catch(e){}};
tick();setInterval(tick,30000);

/* mobile menu */
const sheet=$('#sheet'),mb=$('.menu-b');
const setM=o=>{sheet.classList.toggle('open',o);mb.setAttribute('aria-expanded',o);document.body.style.overflow=o?'hidden':''};
mb.addEventListener('click',()=>setM(true));$('.close',sheet).addEventListener('click',()=>setM(false));
$$('a',sheet).forEach(a=>a.addEventListener('click',()=>setM(false)));

/* eyes follow the cursor */
const eyes=$$('.eye');let ex=innerWidth/2,ey=innerHeight/3,lastMove=0;
addEventListener('pointermove',e=>{ex=e.clientX;ey=e.clientY;lastMove=performance.now()},{passive:true});
addEventListener('pointerdown',e=>{ex=e.clientX;ey=e.clientY;lastMove=performance.now()},{passive:true});
const look=t=>{let tx=ex,ty=ey;
 if(t-lastMove>2500){tx=innerWidth*(.5+.4*Math.sin(t/1700));ty=innerHeight*(.45+.3*Math.cos(t/2300))}
 for(const el of eyes){const r=el.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight||!r.width)continue;
  const p=el.firstElementChild;if(!p)continue;const cx=r.left+r.width/2,cy=r.top+r.height/2,dx=tx-cx,dy=ty-cy,dd=Math.hypot(dx,dy)||1;
  const pw=p.getBoundingClientRect().width||r.width*.46,max=(r.width-pw)/2*.82,k=Math.min(max,dd/6);
  const ox=+(p.dataset.x||0),oy=+(p.dataset.y||0),nx=ox+(dx/dd*k-ox)*.18,ny=oy+(dy/dd*k-oy)*.18;p.dataset.x=nx;p.dataset.y=ny;
  p.style.setProperty('--ex',nx.toFixed(2)+'px');p.style.setProperty('--ey',ny.toFixed(2)+'px')}
 requestAnimationFrame(look)};
if(!rm){requestAnimationFrame(look);const blink=()=>{eyes.forEach(e=>{e.classList.remove('blink');void e.offsetWidth;e.classList.add('blink')});setTimeout(blink,2800+Math.random()*3200)};setTimeout(blink,2600)}

/* cursor */
const cur=$('.cur');
if(fine&&!rm&&cur){let cx=0,cy=0,x=0,y=0;
 addEventListener('pointermove',e=>{cx=e.clientX;cy=e.clientY;cur.classList.add('on');const t=e.target.closest('.wcard,a,button,label,summary');const v=!!(t&&t.classList.contains('wcard'));cur.classList.toggle('view',v);cur.classList.toggle('link',!!t&&!v)});
 document.addEventListener('pointerleave',()=>cur.classList.remove('on'));
 const f=()=>{x+=(cx-x)*.2;y+=(cy-y)*.2;cur.style.transform='translate3d('+x+'px,'+y+'px,0)';requestAnimationFrame(f)};f()}

/* magnetic buttons */
if(fine&&!rm)$$('.btn,.copy,.fchip').forEach(b=>{
 b.addEventListener('pointermove',e=>{const r=b.getBoundingClientRect();b.style.transition='translate .15s linear, transform .2s, background .3s, color .3s, box-shadow .3s';b.style.translate=((e.clientX-r.left-r.width/2)*.2).toFixed(1)+'px '+((e.clientY-r.top-r.height/2)*.3).toFixed(1)+'px'});
 b.addEventListener('pointerleave',()=>{b.style.transition='translate .7s cubic-bezier(.34,1.56,.64,1), transform .2s, background .3s, color .3s, box-shadow .3s';b.style.translate=''})});

/* headings rise in once */
if('IntersectionObserver' in window&&!rm){
 const io=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){en.target._h.classList.add('shown');io.unobserve(en.target)}}),{rootMargin:'0px 0px -12% 0px'});
 $$('main h2').forEach(h=>{h.classList.add('rv');const w=h.parentElement;w._h=h;io.observe(w)});
 const io2=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){en.target.classList.add('pop');io2.unobserve(en.target)}}),{rootMargin:'0px 0px -10% 0px'});
}

/* work filters */
const chips=$$('.fchip');
chips.forEach(c=>c.addEventListener('click',()=>{const f=c.dataset.f;chips.forEach(x=>{x.classList.toggle('on',x===c);x.setAttribute('aria-pressed',x===c)});
 $$('.wcard').forEach(w=>w.classList.toggle('out',f!=='All'&&w.dataset.kind!==f))}));

/* swatches: copy hex */
const swn=$('#swn');
$$('.sw').forEach(s=>s.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(s.dataset.hex);swn.textContent=s.dataset.hex+' copied.'}catch(e){swn.textContent=s.dataset.hex}}));

/* services: remember the picked service for the brief */
$$('[data-svc]').forEach(a=>a.addEventListener('click',()=>{try{sessionStorage.setItem('oona-svc',a.dataset.svc)}catch(e){}}));
try{const v=sessionStorage.getItem('oona-svc');if(v){$$('input[name=svc]').forEach(i=>{if(i.value===v)i.checked=true});if($('input[name=svc]'))sessionStorage.removeItem('oona-svc')}}catch(e){}

/* brief builder */
const brief=$('#brief'),note=$('#note');
const copy=async(txt,ok)=>{try{await navigator.clipboard.writeText(txt);note.textContent=ok;note.classList.add('ok')}catch(e){note.textContent='Copy was blocked here. Email hello@oona.example with your notes.';note.classList.remove('ok')}};
if(brief){brief.addEventListener('submit',e=>{e.preventDefault();const f=e.target;
 const svc=$$('input[name=svc]:checked',f).map(i=>i.value),bud=$('input[name=bud]:checked',f);
 if(!svc.length&&!f.ms.value.trim()){note.textContent='Pick a service or tell us what you are launching first.';note.classList.remove('ok');return}
 const txt='Hi oona team,\n\n'+(f.nm.value?"I'm "+f.nm.value+(f.br.value?' from '+f.br.value:'')+'. ':'')+"I'm looking for: "+(svc.join(', ')||'not sure yet')+'.\nBudget: '+(bud?bud.value:'open')+'.\n\n'+(f.ms.value.trim()||'')+'\n';
 const subj='New project brief'+(f.br.value?' — '+f.br.value:'');
 const a=document.createElement('a');a.href='mailto:hello@oona.example?subject='+encodeURIComponent(subj)+'&body='+encodeURIComponent(txt);a.target='_blank';a.rel='noopener';document.body.appendChild(a);a.click();a.remove();
 copy(txt,'Your email app should open with the brief ready to send. If it doesn\'t, the brief is copied: paste it into an email to hello@oona.example.')});
 const cm=$('#copyMail');if(cm)cm.addEventListener('click',()=>copy('hello@oona.example','Address copied.'))}

/* photo pill */
const pimgs=$$('.pill img');let pi=0;
if(pimgs.length){const cyc=()=>{pimgs[pi].classList.remove('on');pi=(pi+1)%pimgs.length;pimgs[pi].classList.add('on')};if(!rm)setInterval(cyc,2600);const h=$('#ct-h');if(h)h.addEventListener('pointerenter',cyc)}
}
