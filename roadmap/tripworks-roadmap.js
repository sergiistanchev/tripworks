/* TripWorks roadmap board: lanes, filters and Supabase upvotes with email code sign-in. */
(function(){
var CFG={url:'https://xzlptwunmepqbhjjyxbk.supabase.co',key:'sb_publishable_OPj8f3dD-mBIz7aI3M4oQQ_qqWimvyY'};
var SDK='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.119.0/dist/umd/supabase.js';
/* Option fields can print their id instead of their name; decode both. */
var OPT={'de50b4e8293d7ee6be99dfaed3a07aaf':'Checkout & Booking','36637eedb5dd55ac58d6bc4f1e750b29':'Trips & Front Counter','8e47e71eb76dab99a14d2788844d6815':'Scheduling & Resources','c3810f5e48a90e7087ac707c09176ee6':'Mobile & Field','ec669818f8311e7ccc78ad1d92c0c254':'Guest Experience','73accb9ea78496c7e04b6f16c5132071':'AI Assistants','37e41cf29939bc447f3bbcf71bb226c7':'Q4 2026','57d7dcd8ec19b0c1f886d8e493c58ccb':'Next year','13d37405f5ddf2ce1501f7cec4ba8081':'No date yet'};
var TIMES=['Q4 2026','Next year','No date yet','Shipped'];
function filters(){
  var norm=function(v){return String(v||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();};
  var decode=function(el){if(!el)return '';var t=el.textContent.trim();if(OPT[t]){t=OPT[t];el.textContent=t;}return t;};
  var cols=[].slice.call(document.querySelectorAll('[data-tw-rm-col]'));
  var rows=[];
  cols.forEach(function(c){[].forEach.call(c.querySelectorAll('.w-dyn-item'),function(it){
    var time=decode(it.querySelector('.roadmap2_date:not([data-tw-rm-cat])')),ti=it.querySelector('.roadmap2_card-title'),tx=it.querySelector('.roadmap2_card-text');
    rows.push({el:it,col:c,category:decode(it.querySelector('[data-tw-rm-cat]')),timeframe:c.classList.contains('is-shipped')?'Shipped':time,text:norm((ti?ti.textContent:'')+' '+(tx?tx.textContent:''))});});});
  var state={category:'all',timeframe:'all',q:''},bar=document.querySelector('[data-tw-rm-controls]'),groups=[];
  var search=bar&&bar.querySelector('[data-tw-rm-search]'),reset=bar&&bar.querySelector('[data-tw-rm-reset]');
  var hit=function(r,skip){return(skip==='category'||state.category==='all'||r.category===state.category)&&(skip==='timeframe'||state.timeframe==='all'||r.timeframe===state.timeframe)&&(!state.q||r.text.indexOf(state.q)>-1);};
  cols.forEach(function(c){var p=document.createElement('p');p.className='tw-rm-none';p.textContent='Nothing here matches your filters.';p.hidden=true;c.appendChild(p);});
  var live=document.createElement('div');live.className='screen-reader';live.setAttribute('role','status');live.style.cssText='position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)';if(bar)bar.appendChild(live);
  if(bar)[].forEach.call(bar.querySelectorAll('[data-tw-rm-filter]'),function(g){
    var key=g.getAttribute('data-tw-rm-filter'),wrap=g.querySelector('[data-tw-rm-options]'),all=wrap&&wrap.querySelector('[data-tw-rm-option]');if(!all)return;
    var vals=rows.map(function(r){return r[key];}).filter(function(v,i,a){return v&&a.indexOf(v)===i;});
    if(key==='timeframe')vals.sort(function(a,b){var x=TIMES.indexOf(a),y=TIMES.indexOf(b);return(x<0?1.5:x)-(y<0?1.5:y)||a.localeCompare(b);});else vals.sort();
    var opts=[all];vals.forEach(function(v){var o=all.cloneNode(true);o.setAttribute('data-tw-rm-option',v);(o.firstElementChild||o).textContent=v;wrap.appendChild(o);opts.push(o);});
    opts.forEach(function(o){var n=document.createElement('div');n.setAttribute('data-n','');n.setAttribute('aria-hidden','true');o.appendChild(n);o.setAttribute('tabindex','0');
      var pick=function(e){e.preventDefault();var v=o.getAttribute('data-tw-rm-option');state[key]=state[key]===v?'all':v;draw();var dd=g.querySelector('.w-dropdown');if(dd&&window.jQuery)window.jQuery(dd).triggerHandler('w-close.w-dropdown');};
      o.addEventListener('click',pick);o.addEventListener('keydown',function(e){if(e.key===' ')pick(e);});});
    groups.push({key:key,opts:opts,label:g.querySelector('[data-tw-rm-label]')});});
  function draw(){
    rows.forEach(function(r){r.el.hidden=!hit(r);});
    var on=state.category!=='all'||state.timeframe!=='all'||!!state.q,total=0;
    cols.forEach(function(c){var n=rows.filter(function(r){return r.col===c&&!r.el.hidden;}).length;total+=n;var el=c.querySelector('[data-tw-rm-count]');if(el)el.textContent=n;c.querySelector('.tw-rm-none').hidden=n>0||!on;});
    groups.forEach(function(g){g.opts.forEach(function(o){var v=o.getAttribute('data-tw-rm-option'),n=rows.filter(function(r){return hit(r,g.key)&&(v==='all'||r[g.key]===v);}).length;o.setAttribute('aria-pressed',String(state[g.key]===v));o.querySelector('[data-n]').textContent=n;});if(g.label)g.label.textContent=state[g.key]==='all'?'All':state[g.key];});
    if(reset)reset.hidden=!on;live.textContent=on?total+' of '+rows.length+' roadmap items':'';
  }
  if(search){search.addEventListener('input',function(){state.q=norm(search.value);draw();});}
  if(reset){reset.setAttribute('tabindex','0');var clear=function(e){e.preventDefault();state.category=state.timeframe='all';state.q='';if(search){search.value='';search.focus();}draw();};reset.addEventListener('click',clear);reset.addEventListener('keydown',function(e){if(e.key===' ')clear(e);});}
  draw();
}
function ready(f){document.readyState==='loading'?document.addEventListener('DOMContentLoaded',f):f();}
ready(function(){
  filters();
  var btns=[].slice.call(document.querySelectorAll('[data-tw-rm-vote]'));if(!btns.length)return;
  var board=btns[0].closest('.roadmap2_board')||document.body;
  var msg=document.createElement('p');msg.className='tw-rm-msg';msg.setAttribute('role','status');msg.setAttribute('aria-live','polite');board.after(msg);
  var say=function(t){msg.textContent=t;};
  var totals=new Map(),mine=new Map(),client=null,session=null,ready=false,busy=false,pending=null,email='',resendAt=0,ver=0;
  var dlg=document.querySelector('dialog.tw-rm-dialog');if(dlg)document.body.appendChild(dlg);
  var form=dlg&&dlg.querySelector('form'),eIn=dlg&&dlg.querySelector('[name=email]'),cIn=dlg&&dlg.querySelector('[name=code]'),dMsg=dlg&&dlg.querySelector('[data-msg]');
  function stage(s){dlg.querySelectorAll('[data-stage]').forEach(function(el){el.hidden=el.dataset.stage!==s;});}
  function shipped(b){return !!b.closest('.is-shipped');}
  function paint(){btns.forEach(function(b){var id=b.getAttribute('data-tw-rm-vote'),c=totals.get(id),on=mine.get(id)===1,n=c?Number(c.up_count)||0:null;
    b.setAttribute('role','button');b.setAttribute('tabindex','0');
    b.setAttribute('aria-disabled',String(!ready||shipped(b)||busy));b.setAttribute('aria-pressed',String(on));b.classList.toggle('is-voted',on);
    b.textContent=(on?'\u2713 Voted':'\u25B2 Vote')+(n!==null?' \u00B7 '+n:'');});}
  function refresh(){var v=++ver;return client.rpc('roadmap_vote_totals').then(function(r){if(r.error)throw r.error;var t=new Map((r.data||[]).map(function(x){return[x.item_id,x];}));
    var p=session?client.rpc('roadmap_my_votes').then(function(o){if(o.error)throw o.error;return new Map((o.data||[]).map(function(x){return[x.item_id,Number(x.direction)];}));}):Promise.resolve(new Map());
    return p.then(function(m){if(v!==ver)return;totals=t;mine=m;ready=true;paint();});});}
  function save(id,dir){if(busy)return Promise.resolve();busy=true;paint();
    return client.rpc('roadmap_cast_vote',{p_item_id:id,p_direction:dir}).then(function(r){if(r.error)throw r.error;var s=Array.isArray(r.data)?r.data[0]:r.data;if(!s)throw new Error('not saved');ver++;totals.set(id,s);if(Number(s.direction))mine.set(id,Number(s.direction));else mine.delete(id);say(dir===0?'Your vote was removed.':'Thanks, your vote was saved.');})
    .catch(function(e){var m=(e&&e.message)||'';say(/wait a minute/i.test(m)?'Please wait a minute before voting again.':/closed/i.test(m)?'Voting is closed for this item.':'We couldn\u2019t save your vote. Please try again.');})
    .then(function(){busy=false;paint();});}
  function vote(b){if(shipped(b))return;if(b.getAttribute('aria-disabled')==='true'){if(!ready)say('Voting is temporarily unavailable.');return;}
    var id=b.getAttribute('data-tw-rm-vote');if(!id)return;var dir=mine.get(id)===1?0:1;
    if(session){save(id,dir);return;}
    if(!dlg||!dlg.showModal){say('Email verification is temporarily unavailable.');return;}
    pending={id:id,dir:dir};stage('email');dMsg.textContent='';dlg.showModal();eIn.focus();}
  board.addEventListener('click',function(e){var b=e.target.closest('[data-tw-rm-vote]');if(b){e.preventDefault();vote(b);}});
  board.addEventListener('keydown',function(e){var b=e.target.closest('[data-tw-rm-vote]');if(b&&(e.key==='Enter'||e.key===' ')){e.preventDefault();vote(b);}});
  var authBusy=false;
  function send(){if(Date.now()<resendAt){dMsg.textContent='Please wait a moment before requesting another code.';return Promise.resolve();}
    if(!eIn.checkValidity()){eIn.reportValidity();return Promise.resolve();}email=eIn.value.trim();
    return client.auth.signInWithOtp({email:email,options:{shouldCreateUser:true}}).then(function(r){if(r.error)throw r.error;resendAt=Date.now()+60000;stage('code');dMsg.textContent='Check your email for your code.';cIn.value='';cIn.focus();});}
  function verify(){var t=cIn.value.replace(/\s/g,'');if(!/^\d{6,10}$/.test(t)){dMsg.textContent='Enter the code from your email.';cIn.focus();return Promise.resolve();}
    return client.auth.verifyOtp({email:email,token:t,type:'email'}).then(function(r){if(r.error)throw r.error;session=r.data.session;if(!session)throw new Error('incomplete');var v=pending;pending=null;dlg.close();return refresh().then(function(){if(v)return save(v.id,v.dir);});});}
  function act(a){if(a==='close'){dlg.close();return;}if(a==='change'){stage('email');dMsg.textContent='';eIn.focus();return;}if(authBusy||!client)return;authBusy=true;
    var isVerify=a==='verify';(isVerify?verify():send()).catch(function(){dMsg.textContent=isVerify?'That code is invalid or expired. Try again or request a new code.':'We couldn\u2019t send a code. Please try again shortly.';}).then(function(){authBusy=false;});}
  if(dlg){dlg.addEventListener('click',function(e){var b=e.target.closest('[data-act]');if(b){e.preventDefault();act(b.dataset.act);}});
    form.addEventListener('submit',function(e){e.preventDefault();act(dlg.querySelector('[data-stage=email]').hidden?'verify':'send');});
    dlg.addEventListener('close',function(){pending=null;});}
  paint();
  new Promise(function(res,rej){if(window.supabase&&window.supabase.createClient)return res(window.supabase);var s=document.createElement('script');s.src=SDK;s.async=true;s.crossOrigin='anonymous';s.onload=function(){window.supabase&&window.supabase.createClient?res(window.supabase):rej();};s.onerror=rej;document.head.append(s);})
  .then(function(sdk){client=sdk.createClient(CFG.url,CFG.key,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:false,storageKey:'tripworks-roadmap-auth'}});return client.auth.getSession();})
  .then(function(r){if(r.error)throw r.error;session=r.data.session;return refresh();})
  .then(function(){client.auth.onAuthStateChange(function(_e,n){session=n;setTimeout(function(){refresh().catch(function(){});},0);});window.addEventListener('focus',function(){refresh().catch(function(){});});})
  .catch(function(){ready=false;paint();say('Voting is temporarily unavailable.');});
});
})();
