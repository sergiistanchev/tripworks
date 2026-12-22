/* TripWorks engine section: engine block, app tabs and 3D app carousel. Mount: <div id="tw-engine" data-hold-seconds="4"></div> */
(function(){
var CSS="\n@property --tw-turn{syntax:\"<angle>\";initial-value:0deg;inherits:false}\n.tw-eng{position:relative;width:100%;font-family:system-ui,-apple-system,\"Segoe UI\",Roboto,\"Helvetica Neue\",Arial,sans-serif;color:#222;-webkit-font-smoothing:antialiased;text-align:center}\n.tw-eng *{box-sizing:border-box}\n.tw-eng .tw-engine{position:relative;isolation:isolate;max-width:1000px;margin:0 auto;padding:22px 24px 20px;text-align:left;border-radius:20px;box-shadow:0 0 0 7px rgba(57,91,255,.10),0 22px 50px -12px rgba(1,19,109,.45),0 0 40px rgba(66,105,255,.18)}\n.tw-eng .tw-engine::before,.tw-eng .tw-engine::after{content:\"\";position:absolute;border-radius:inherit;pointer-events:none}\n.tw-eng .tw-engine::before{inset:-2px;z-index:-2;background:conic-gradient(from var(--tw-turn),#87aaff,#193cbd 18%,#668aff 36%,#fff 44%,#7ccaff 47%,#2347cc 58%,#526dff 83%,#fff 94%,#87aaff);animation:twTurn 5s linear infinite}\n.tw-eng .tw-engine::after{inset:0;z-index:-1;background:linear-gradient(110deg,transparent 41%,rgba(169,216,255,.08) 46%,rgba(255,255,255,.22) 50%,rgba(169,216,255,.08) 54%,transparent 59%) 115% 0/350% 100% no-repeat,radial-gradient(ellipse at 50% 130%,rgba(51,85,255,.55) 0%,transparent 60%),linear-gradient(120deg,#06155F,#0B1F8C 50%,#051158);box-shadow:inset 0 1px 2px rgba(255,255,255,.25),inset 0 -3px 10px rgba(0,0,0,.25);animation:twSheen 5.5s ease-in-out infinite}\n@keyframes twTurn{to{--tw-turn:360deg}}\n@keyframes twSheen{0%,15%{background-position:115% 0,center,center}55%,100%{background-position:-15% 0,center,center}}\n@keyframes twFlow{0%{transform:translateY(-10px);opacity:0}25%{opacity:1}75%{opacity:1}100%{transform:translateY(40px);opacity:0}}\n.tw-eng .tw-line{width:2px;margin:0 auto;background:rgba(51,85,255,.5)}\n.tw-eng .tw-rail{position:relative;height:48px;overflow:hidden;touch-action:pan-y;user-select:none;cursor:grab;-webkit-mask-image:linear-gradient(90deg,transparent 0%,#000 18%,#000 82%,transparent 100%);mask-image:linear-gradient(90deg,transparent 0%,#000 18%,#000 82%,transparent 100%)}\n.tw-eng .tw-track{position:absolute;left:0;top:2px;display:flex;gap:8px;white-space:nowrap;will-change:transform}\n.tw-eng .tw-pill{flex:none;height:44px;padding:0 18px;border-radius:999px;font:inherit;font-size:14px;font-weight:600;cursor:pointer;border:1px solid #DCE1F3;background:rgba(255,255,255,.85);color:#01136D;transition:background-color .3s ease,color .3s ease,border-color .3s ease,box-shadow .3s ease}\n.tw-eng .tw-pill.is-active{border-color:#3355FF;background:#3355FF;color:#fff;box-shadow:0 8px 20px rgba(51,85,255,.28)}\n.tw-eng .tw-pill:focus-visible{outline:2px solid #3355FF;outline-offset:2px}\n.tw-eng .tw-stage{position:relative;height:434px;touch-action:pan-y;user-select:none;cursor:grab}\n.tw-eng .tw-link{position:absolute;left:50%;top:0;width:2px;margin-left:-1px;height:0;background:rgba(51,85,255,.5);pointer-events:none}\n.tw-eng .tw-card{position:absolute;left:50%;top:50%;will-change:transform,opacity;border-radius:14px;background:#fff;box-shadow:0 24px 60px rgba(1,19,109,.16),0 2px 6px rgba(1,19,109,.06);overflow:hidden;text-align:left}\n.tw-eng .tw-img{display:block;width:100%;height:100%;pointer-events:none;user-select:none;-webkit-user-drag:none}\n.tw-eng .tw-veil{position:absolute;inset:0;background:#EEF1FB;pointer-events:none}\n@media (prefers-reduced-motion:reduce){.tw-eng .tw-flow,.tw-eng .tw-engine::before,.tw-eng .tw-engine::after{animation:none}}\n@media (max-width:767px){.tw-eng .tw-engine{padding:18px 16px 16px}.tw-eng .tw-engine>div:last-child{display:flex!important;flex-wrap:wrap;gap:6px!important}.tw-eng .tw-engine>div:last-child>span{font-size:13px!important;padding:7px 12px!important}.tw-eng .tw-engine>div:first-child>span:last-child{display:none}.tw-eng .tw-engine>div:first-child span[style*='font-size:24px']{font-size:20px!important}.tw-eng .tw-pill{height:40px;padding:0 14px;font-size:13px}.tw-eng .tw-rail{height:44px}}\n",ENGINE="<div class=\"tw-engine\" style=\"max-width:1000px;margin:0 auto;padding:22px 24px 20px;text-align:left\">\n<div style=\"position:relative;display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:14px\">\n<span style=\"display:inline-flex;align-items:center;gap:10px\"><span style=\"width:28px;height:28px;border-radius:8px;background:#fff;display:inline-flex;align-items:center;justify-content:center\"><svg aria-hidden=\"true\" width=\"14\" height=\"14\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"#3355FF\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M4 7h16M4 12h16M4 17h16\"></path></svg></span><span style=\"font-family:'Ppradiogrotesk',Arial,sans-serif;font-weight:400;letter-spacing:-0.01em;font-size:24px;color:#FFFFFF\">The TripWorks engine</span></span>\n<span style=\"font-size:13px;color:rgba(255,255,255,.72)\">The same foundation under every app</span>\n</div>\n<div style=\"position:relative;display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:8px\">\n<span style=\"font-size:14px;font-weight:500;color:#FFFFFF;background:#3355FF;box-shadow:inset 0 1px 0 rgba(255,255,255,.18);border-radius:999px;padding:9px 6px;text-align:center\">Reservations</span>\n<span style=\"font-size:14px;font-weight:500;color:#FFFFFF;background:#3355FF;box-shadow:inset 0 1px 0 rgba(255,255,255,.18);border-radius:999px;padding:9px 6px;text-align:center\">Payments</span>\n<span style=\"font-size:14px;font-weight:500;color:#FFFFFF;background:#3355FF;box-shadow:inset 0 1px 0 rgba(255,255,255,.18);border-radius:999px;padding:9px 6px;text-align:center\">Inventory</span>\n<span style=\"font-size:14px;font-weight:500;color:#FFFFFF;background:#3355FF;box-shadow:inset 0 1px 0 rgba(255,255,255,.18);border-radius:999px;padding:9px 6px;text-align:center\">Pricing</span>\n<span style=\"font-size:14px;font-weight:500;color:#FFFFFF;background:#3355FF;box-shadow:inset 0 1px 0 rgba(255,255,255,.18);border-radius:999px;padding:9px 6px;text-align:center\">Resources</span>\n<span style=\"font-size:14px;font-weight:500;color:#FFFFFF;background:#3355FF;box-shadow:inset 0 1px 0 rgba(255,255,255,.18);border-radius:999px;padding:9px 6px;text-align:center\">Distribution</span>\n<span style=\"font-size:14px;font-weight:500;color:#FFFFFF;background:#3355FF;box-shadow:inset 0 1px 0 rgba(255,255,255,.18);border-radius:999px;padding:9px 6px;text-align:center\">Customer data</span>\n<span style=\"font-size:14px;font-weight:500;color:#FFFFFF;background:#3355FF;box-shadow:inset 0 1px 0 rgba(255,255,255,.18);border-radius:999px;padding:9px 6px;text-align:center\">Security</span>\n</div>\n</div>",FILES=["today.webp", "manifest.webp", "branded-storefront.webp", "boarding-board.webp", "flight-check-in.webp", "city-operations.webp"],NAMES=["Today", "Manifest", "Branded storefront", "Boarding board", "Flight check-in", "City operations"],BOX=[[1046, 640], [560, 340], [1046, 640], [1046, 640], [1046, 640], [1046, 640]];
var SRC=(document.currentScript&&document.currentScript.src)||'';var BASE=SRC?SRC.replace(/[^\/]*$/,''):'';
var T=[[0,1,0,1],[0.32,0.8,0.22,1],[0.52,0.6,0.42,1],[0.62,0.45,0.6,0]],N=6;
function init(m){
 if(m.__twEng)return;m.__twEng=1;
 if(!document.getElementById('tw-engine-css')){var st=document.createElement('style');st.id='tw-engine-css';st.textContent=CSS;document.head.appendChild(st);}
 var hold=(parseFloat(m.getAttribute('data-hold-seconds'))||4)*1000;
 var h='<div class="tw-eng">'+ENGINE+'<div class="tw-line" aria-hidden="true" style="position:relative;height:30px"><span class="tw-flow" style="position:absolute;left:-3px;top:0;width:8px;height:8px;border-radius:999px;background:#3355FF;box-shadow:0 0 0 4px rgba(51,85,255,.15);animation:twFlow 1.8s ease-in infinite"></span></div>';
 h+='<div class="tw-rail" role="tablist" aria-label="Apps built on the engine"><div class="tw-track">';
 for(var c=0;c<3;c++)for(var i=0;i<N;i++)h+='<button type="button" class="tw-pill" role="tab" data-pill="'+i+'"'+(c===1?'':' aria-hidden="true" tabindex="-1"')+'>'+NAMES[i]+'</button>';
 h+='</div></div><div class="tw-line" aria-hidden="true" style="height:22px"></div><div class="tw-stage"><div class="tw-link" aria-hidden="true"></div>';
 for(i=0;i<N;i++)h+='<div class="tw-card" data-card="'+i+'" aria-label="'+NAMES[i]+'"><img class="tw-img" src="'+(m.getAttribute('data-base')||BASE)+'apps/'+FILES[i]+'" alt="" width="'+BOX[i][0]+'" height="'+BOX[i][1]+'" decoding="async" draggable="false"><div class="tw-veil"></div></div>';
 h+='</div></div>';
 m.innerHTML=h;
 var root=m.firstChild,rail=root.querySelector('.tw-rail'),track=root.querySelector('.tw-track'),stage=root.querySelector('.tw-stage'),link=root.querySelector('.tw-link');
 var cards=[].slice.call(stage.querySelectorAll('.tw-card')),veils=cards.map(function(c){return c.querySelector('.tw-veil')});
 var pills=[].slice.call(track.children);
 var W=700,pos=0,centers=null,drag=null,hover=false,visible=true,raf=0,timer=0,active=-1;
 var mq=window.matchMedia?matchMedia('(prefers-reduced-motion: reduce)'):null,reduce=!!(mq&&mq.matches);
 function wrap(d){return d-N*Math.round(d/N)}
 function step(k){return k==='rail'&&centers?Math.max(60,(centers[12]-centers[6])/N):W*0.42}
 function layout(){
  var sw=stage.clientWidth||1160;W=sw<720?Math.round(sw*0.84):Math.round(Math.min(700,(sw/2-12)/0.82));
  for(var i=0;i<N;i++){cards[i].style.width=W+'px';cards[i].style.height=Math.round(W*BOX[i][1]/BOX[i][0])+'px';}
  stage.style.height=Math.round(W*0.615)+'px';
  centers=pills.map(function(p){return p.offsetLeft+p.offsetWidth/2});
 }
 function apply(){
  for(var i=0;i<N;i++){
   var d=wrap(i-pos),a=Math.min(3,Math.abs(d)),k=Math.min(2,Math.floor(a)),t=a-k,A=T[k],B=T[k+1];
   var L=function(n){return A[n]+(B[n]-A[n])*t},sg=d<0?-1:1,el=cards[i];
   el.style.transform='translate(-50%,-50%) translateX('+(sg*L(0)*W).toFixed(1)+'px) scale('+L(1).toFixed(4)+')';
   el.style.opacity=L(3).toFixed(3);el.style.zIndex=100-Math.round(a*10);el.style.pointerEvents=L(3)<0.2?'none':'auto';
   veils[i].style.opacity=L(2).toFixed(3);
  }
  var b0=Math.floor(pos),fr=pos-b0,ia=((b0%N)+N)%N,ib=(ia+1)%N,hh=cards[ia].offsetHeight+(cards[ib].offsetHeight-cards[ia].offsetHeight)*fr;
  link.style.height=Math.max(0,Math.ceil((stage.clientHeight-hh)/2)+2)+'px';
  if(centers){var mm=((pos%N)+N)%N,j=6+Math.floor(mm),f=mm-Math.floor(mm),c=centers[j]+(centers[j+1]-centers[j])*f;track.style.transform='translateX('+(rail.clientWidth/2-c).toFixed(1)+'px)';}
  var ac=((Math.round(pos)%N)+N)%N;
  if(ac!==active){active=ac;pills.forEach(function(p,x){var on=(x%N)===ac;p.classList.toggle('is-active',on);if(x>=N&&x<2*N){p.setAttribute('aria-selected',on?'true':'false');p.tabIndex=on?0:-1;}});}
 }
 function stop(){if(raf)cancelAnimationFrame(raf);raf=0;clearTimeout(timer)}
 function ease(t,slow){return slow?(t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2):1-Math.pow(1-t,3)}
 function animTo(target,ms,slow){
  stop();
  if(reduce||!ms){pos=target;apply();restart();return}
  var from=pos,t0=performance.now();
  (function fr(now){var t=Math.min(1,(now-t0)/ms);pos=from+(target-from)*ease(t,slow);apply();if(t<1)raf=requestAnimationFrame(fr);else{raf=0;pos=target;restart();}})(t0);
 }
 function goTo(i){animTo(Math.round(pos+wrap(i-pos)),600)}
 function restart(){
  clearTimeout(timer);if(reduce)return;
  timer=setTimeout(function tick(){if(!drag&&!hover&&visible&&!document.hidden)animTo(Math.round(pos)+1,1100,true);else timer=setTimeout(tick,700)},hold);
 }
 function down(kind){return function(e){
  if(e.button!==undefined&&e.button!==0)return;stop();
  var hit=e.target.closest?e.target.closest('[data-card],[data-pill]'):null;
  drag={kind:kind,x0:e.clientX,p0:pos,lx:e.clientX,lt:performance.now(),v:0,moved:false,hit:hit,el:e.currentTarget,id:e.pointerId};
 }}
 function move(e){
  var d=drag;if(!d)return;var dx=e.clientX-d.x0;
  if(!d.moved&&Math.abs(dx)>5){d.moved=true;d.el.style.cursor='grabbing';try{d.el.setPointerCapture(d.id)}catch(er){}}
  if(!d.moved)return;
  var now=performance.now(),dt=Math.max(1,now-d.lt);d.v=0.7*((e.clientX-d.lx)/dt)+0.3*d.v;d.lx=e.clientX;d.lt=now;
  pos=d.p0-dx/step(d.kind);apply();
 }
 function up(){
  var d=drag;if(!d)return;drag=null;d.el.style.cursor='grab';
  if(!d.moved){if(d.hit)goTo(+(d.hit.getAttribute('data-pill')||d.hit.getAttribute('data-card'))%N);else animTo(Math.round(pos),300);return}
  var fl=Math.max(-2.5,Math.min(2.5,-d.v*240/step(d.kind)));animTo(Math.round(pos+fl),480);
 }
 [[stage,'stage'],[rail,'rail']].forEach(function(p){
  p[0].addEventListener('pointerdown',down(p[1]));p[0].addEventListener('pointermove',move);p[0].addEventListener('pointerup',up);p[0].addEventListener('pointercancel',up);
  p[0].addEventListener('pointerenter',function(){hover=true});p[0].addEventListener('pointerleave',function(){hover=false});
 });
 track.addEventListener('click',function(e){if(e.detail===0){var b=e.target.closest('[data-pill]');if(b)goTo(+b.getAttribute('data-pill'))}});
 rail.addEventListener('keydown',function(e){if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();goTo(active+(e.key==='ArrowRight'?1:-1));setTimeout(function(){var p=pills[N+((active%N)+N)%N];p&&p.focus()},0)}});
 function relayout(){layout();apply()}
 relayout();
 if(document.fonts&&document.fonts.ready)document.fonts.ready.then(relayout);
 if(window.ResizeObserver)new ResizeObserver(relayout).observe(stage);else addEventListener('resize',relayout);
 if(window.IntersectionObserver)new IntersectionObserver(function(es){visible=es[0].isIntersecting},{threshold:0.2}).observe(stage);
 if(mq&&mq.addEventListener)mq.addEventListener('change',function(){reduce=mq.matches;restart()});
 restart();
}
function boot(){var ms=document.querySelectorAll('#tw-engine,[data-tw-engine]');for(var i=0;i<ms.length;i++)init(ms[i])}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
