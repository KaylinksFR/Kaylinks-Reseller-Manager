// V5 — habillage visuel uniquement. Aucune donnée, aucun calcul ni aucune règle métier n'est modifié :
// ce fichier relit le HTML produit par app.js / enhance.js et l'enrichit (icônes, badges, listes, formulaires repliables).
const shapes={
Accueil:'<path d="M3 10 12 3l9 7v11h-6v-7H9v7H3z"/>',
Stock:'<path d="m3 7 9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10"/>',
Achats:'<path d="M3 4h2l3 12h11l2-9H6"/><circle cx="9" cy="20" r="1"/><circle cx="18" cy="20" r="1"/>',
Ventes:'<path d="M3 17 10 10l4 4 7-9M15 5h6v6"/>',
Plus:'<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
Suivi:'<path d="M3 6h11v10H3zM14 9h4l3 3v4h-7"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>',
Notifications:'<path d="M6 9a6 6 0 0 1 12 0c0 6 2 7 2 7H4s2-1 2-7M10 20a2 2 0 0 0 4 0"/>',
Finances:'<path d="M4 7h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a1 1 0 0 1-1-1zM4 7l11-3v3M16 13h1"/>',
Simulateur:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 11h1m3 0h1m3 0h0M8 15h1m3 0h1m3 0v3"/>',
Paramètres:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3m0 14v3M4.9 4.9 7 7m10 10 2.1 2.1M2 12h3m14 0h3M4.9 19.1 7 17m10-10 2.1-2.1"/>',
Sauvegarde:'<path d="M7 18a5 5 0 1 1 1-9.9A6 6 0 0 1 19 10a4 4 0 0 1-1 8M12 12v8m-3-3 3 3 3-3"/>',
money:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 10h18m-5 5h2"/>',
target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/>',
clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
alert:'<path d="M12 3 2 20h20zM12 10v4m0 3h0"/>',
check:'<path d="m5 12 5 5 9-10"/>',
add:'<path d="M12 5v14M5 12h14"/>'};
const visualIcon=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${shapes[k]||shapes.money}</svg>`;
const oldCard=card;
const baseRender=render;
let openForm=false,lastPage='';
function quickAdd(p){openForm=true;if(page===p)render();else go(p)}

const hue=s=>{let h=0;for(const c of String(s))h=(h*31+c.charCodeAt(0))%360;return h};
const brandColors={vinted:'#0a9ea6',leboncoin:'#e8601c',ebay:'#2a64c5',depop:'#d93a2b',opla:'#7a5bc4','facebook marketplace':'#1f6fe0'};
const platformChip=p=>`<span class="chip platform" style="--c:${brandColors[String(p).toLowerCase()]||`hsl(${hue(p)} 45% 42%)`}">${esc(p)}</span>`;
const chip=(t,c='')=>`<span class="chip ${c}">${esc(t)}</span>`;
const avatar=(t,icon)=>`<span class="avatar" style="--h:${hue(t)}">${icon?visualIcon(icon):esc(String(t||'?').trim().charAt(0).toUpperCase())}</span>`;
const fmtD=d=>{if(!d)return '';let x=new Date(d+'T12:00:00');if(isNaN(x))return esc(d);return x.toLocaleDateString(window.LOCALE||'fr-FR',{day:'numeric',month:'short',...(d.slice(0,4)!==today().slice(0,4)?{year:'numeric'}:{})})};
const plural=(n,w)=>`${n} ${w}${Math.abs(n)>1?'s':''}`;

const listInfo={
Stock:['products','Mes produits','Aucun produit pour l’instant','Ajoute ton premier article pour suivre ton stock.','Ajouter un produit'],
Achats:['buys','Mes achats','Aucun achat enregistré','Note ici chaque commande payée à un fournisseur.','Enregistrer un achat'],
Ventes:['sales','Mes ventes','Aucune vente pour l’instant','Ta première vente apparaîtra ici.','Enregistrer une vente'],
Finances:['finance','Mes mouvements','Aucun mouvement','Dépenses, apports et retraits apparaîtront ici.','Ajouter un mouvement']};

function decorateItem(k,item,el){
  el.classList.add('item');
  const line=el.querySelector('.line'),title=el.querySelector('h2'),muted=el.querySelector('p.muted');
  if(k==='products'){
    const s=stock(item.id),n=s.available,cls=n<=0?'out':n<=item.threshold?'low':'ok';
    title.insertAdjacentHTML('beforebegin',avatar(item.name));
    line.querySelector('b').outerHTML=chip(n<=0?'Rupture':plural(n,'disponible'),'stock '+cls);
    if(muted)muted.innerHTML=item.category?chip(item.category,'soft'):'<span class="muted">Sans catégorie</span>';
    const p=muted?.nextElementSibling;
    if(p&&p.tagName==='P')p.outerHTML=`<div class="stats"><div><small>Coût moyen</small><b>${money(s.avg)}</b></div><div><small>Prix cible</small><b>${money(item.price)}</b></div><div><small>Marge visée</small><b class="${item.price-s.avg<0?'neg':''}">${item.price?money(item.price-s.avg):'—'}</b></div></div>`;
  }
  if(k==='buys'){
    title.insertAdjacentHTML('beforebegin',avatar(item.label,'Achats'));
    if(item.qty>0)el.querySelector('.line')?.insertAdjacentHTML('afterend',`<p class="unit-cost">${typeof curLang==='function'&&curLang()==='en'?'Average cost':'Coût moyen'} <b>${money(Math.round(cost(item)/item.qty))}</b> ${typeof curLang==='function'&&curLang()==='en'?'per unit':'/ unité'}${+item.fees?` · ${typeof curLang==='function'&&curLang()==='en'?'incl. fees':'dont frais'} ${money(item.fees)}`:''}</p>`);
    if(muted)muted.innerHTML=`${fmtD(item.date)}${item.supplier?' · '+esc(item.supplier):''}${item.notes?' · <i>'+esc(item.notes)+'</i>':''} <button type="button" class="chip ${item.received?'paid':'todo'}" data-act="receipt" data-id="${esc(item.id)}" aria-haspopup="menu">${esc(item.received?'Reçu · '+fmtD(item.received):'En attente')}<em class="caret">▾</em></button>`;
  }
  if(k==='sales'){
    title.insertAdjacentHTML('beforebegin',avatar(name(item.pid)));
    const st=item.paid?['Encaissé','paid']:item.delivered?['Livré · à encaisser','delivered']:['À livrer','todo'];
    if(muted)muted.innerHTML=`${fmtD(item.date)} ${platformChip(item.platform).replace('<span','<button type="button" data-act="platform" data-id="'+esc(item.id)+'" aria-haspopup="menu"').replace('</span>','<em class="caret">▾</em></button>')} <button type="button" class="chip status ${st[1]}" data-act="status" data-id="${esc(item.id)}" aria-haspopup="menu">${esc(st[0])}<em class="caret">▾</em></button>`;
    const m=muted?.nextElementSibling;
    if(m&&m.tagName==='P'){const pr=profit(item);m.className='margin '+(pr<0?'neg':'pos');m.innerHTML=`Marge directe <b>${pr>0?'+':''}${money(pr)}</b>`}
  }
  if(k==='finance'){
    const t={expense:['Dépense','neg','−'],deposit:['Apport','pos','+'],withdraw:['Retrait','warn','−']}[item.type]||[item.type,'',''];
    title.outerHTML=`<div class="line">${avatar(item.name,'Finances')}<h2>${esc(item.name)}</h2><b class="amount ${t[1]}">${t[2]}${money(item.amount)}</b></div>`;
    const p=el.querySelector('.line + p');if(p)p.outerHTML=`<p class="muted">${fmtD(item.date)} ${chip(t[0],'type '+t[1])}</p>`;
  }
  el.querySelector('.line')?.classList.add('with-avatar');
}

const NAV=['Accueil','Stock','Achats','Ventes','Suivi','Plus'];
if(!mainPages.includes('Suivi'))mainPages.splice(mainPages.indexOf('Plus'),0,'Suivi');
let suiviTab='ventes';
function openSuivi(t){suiviTab=t;if(page==='Suivi')render();else go('Suivi')}
function markBuy(id){
  const b=db.buys.find(x=>x.id===id);if(!b)return;
  const v=prompt('Date de réception (AAAA-MM-JJ)',b.received||today());if(v===null)return;
  if(!dateOK(v)||v<b.date){alert('Date incohérente.');return}
  const first=!b.received,before=db;change({...db,buys:db.buys.map(x=>x.id===id?{...x,received:v}:x)});
  if(db!==before&&window.toast)first?toast('yellow','📦','Réception confirmée',b.label):toast('yellow','🗓️','Date de réception corrigée',b.label);
  if(db!==before&&first&&confirm('Réception enregistrée. Ajouter maintenant les unités dans Stock ?'))go('Stock');
}
const DAILY_KEY='kaylinks-daily';let dailyAlerts=[];
// Points vérifiés : un point confirmé disparaît de la check-list tant que sa situation ne change pas
const ACK_KEY='kaylinks-ack';let pendingAck=null;
const ackKey=a=>`${a.k}|${a.id}|${a.title}`;
const acks=()=>{try{return JSON.parse(localStorage.getItem(ACK_KEY))||{}}catch{return {}}};
const isAcked=a=>acks()[ackKey(a)]===a.reason;
function ackAlert(key){
  const all=alerts(),m=acks(),cur=all.find(x=>ackKey(x)===key),live=new Set(all.map(ackKey));
  if(cur)m[key]=cur.reason;for(const k in m)if(!live.has(k))delete m[k];
  try{localStorage.setItem(ACK_KEY,JSON.stringify(m))}catch{}
}
function dailyOpen(i){
  const a=dailyAlerts[i];if(!a)return;
  if(!a.k){ackAlert(ackKey(a));if(window.toast)toast('mint','👀','Point vérifié',a.title);go('Finances');return}
  openAlert(a.k,a.id);pendingAck={key:ackKey(a),k:a.k,id:a.id};render();window.scrollTo(0,0);
}
function openProduct(id){go('Stock');modify('products',id)}
function dailyToggle(done){try{done?localStorage.setItem(DAILY_KEY,today()):localStorage.removeItem(DAILY_KEY)}catch{}render()}
function daily(al){
  al=al.filter(a=>!isAcked(a));dailyAlerts=al;
  const pend=db.buys.filter(b=>!b.received).length,todo=db.sales.filter(s=>!s.delivered).length,cash=db.sales.filter(s=>s.delivered&&!s.paid).length,n=pend+todo+cash+al.length;
  let seen=false;try{seen=localStorage.getItem(DAILY_KEY)===today()}catch{}
  if(seen)return `<button class="daily-mini" onclick="dailyToggle(false)">${visualIcon('check')}<span>Check-list du jour vue</span>${n?`<span class="count">${n}</span>`:''}<u>Rouvrir</u></button>`;
  let d=new Date().toLocaleDateString(window.LOCALE||'fr-FR',{weekday:'long',day:'numeric',month:'long'});d=d.charAt(0).toUpperCase()+d.slice(1);
  const task=(icon,title,count,label,action)=>`<div class="task ${count?'':'done'}"><span class="task-icon">${visualIcon(count?icon:'check')}</span><div><b>${title}</b><small>${count?label:'Rien en attente'}</small></div>${count?`<button class="secondary" onclick="${action}">Vérifier</button>`:''}</div>`;
  return `<section class="daily"><div class="daily-head"><span class="title-icon">${visualIcon('clock')}</span><div><strong>Ta check-list du jour</strong><small>${esc(d)}</small></div><button class="secondary" onclick="dailyToggle(true)">Vu ✓</button></div>
  <div class="tasks">${task('Achats','Arrivages à vérifier',pend,plural(pend,'achat')+' en attente de réception',"openSuivi('achats')")}${task('Suivi','Colis à envoyer',todo,plural(todo,'vente')+' à livrer',"openSuivi('ventes')")}${task('clock','Paiements à encaisser',cash,plural(cash,'paiement')+' à encaisser',"openSuivi('ventes')")}</div>
  ${al.length?`<div class="checks"><div class="checkhead"><h3>Points à vérifier</h3><span class="count">${al.length}</span></div>${al.slice(0,6).map((a,i)=>`<div class="check ${a.level}"><i></i><div><b>${esc(a.title)}</b><small>${esc(a.reason)}</small></div><button class="secondary" onclick="dailyOpen(${i})">Vérifier</button></div>`).join('')}${al.length>6?`<button class="link" onclick="go('Notifications')">Voir les ${al.length-6} autres →</button>`:''}</div>`:`<p class="allgood">${visualIcon('check')} <span>Aucune anomalie dans tes données.</span></p>`}</section>`;
}
// Petits menus contextuels (plateforme, état de vente, réception)
let saleReturn=false;
function closeMenu(){document.getElementById('ctxmenu')?.remove();document.removeEventListener('pointerdown',menuOutside,true)}
function menuOutside(e){if(!e.target.closest('#ctxmenu'))closeMenu()}
function showMenu(anchor,title,items){
  closeMenu();const m=document.createElement('div');m.id='ctxmenu';m.setAttribute('role','menu');
  m.innerHTML=`<div class="menu-title">${esc(title)}</div>`;
  items.forEach(it=>{if(it==='-'){m.insertAdjacentHTML('beforeend','<hr>');return}
    const b=document.createElement('button');b.type='button';b.setAttribute('role','menuitemradio');b.setAttribute('aria-checked',!!it.checked);
    b.className=(it.checked?'checked ':'')+(it.cls||'');b.innerHTML=`<i class="dot" style="${it.color?'background:'+it.color:''}"></i><span>${esc(it.label)}</span>${it.checked?'<em>✓</em>':''}`;
    b.onclick=()=>{closeMenu();if(!it.checked||it.always)it.action()};m.appendChild(b)});
  document.body.appendChild(m);if(window.translateDom)translateDom(m);
  const r=anchor.getBoundingClientRect(),w=m.offsetWidth,h=m.offsetHeight;
  let top=r.bottom+6;if(top+h>innerHeight-90)top=Math.max(8,r.top-h-6);
  m.style.top=top+'px';m.style.left=Math.min(Math.max(8,r.left),innerWidth-w-8)+'px';
  m.querySelector('button')?.focus({preventScroll:true});menuY=scrollY;
  setTimeout(()=>document.addEventListener('pointerdown',menuOutside,true));
}
addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu()});
let menuY=0;addEventListener('scroll',()=>{if(document.getElementById('ctxmenu')&&Math.abs(scrollY-menuY)>40)closeMenu()},{passive:true});addEventListener('resize',closeMenu);
const setSale=(id,patch,msg,sub)=>{const before=db;change({...db,sales:db.sales.map(x=>x.id===id?{...x,...patch}:x)});if(db!==before&&window.toast)toast('mint',msg[0],msg[1],sub)};
function menuFor(btn){
  const id=btn.dataset.id,act=btn.dataset.act;
  if(act==='platform'){
    const s=db.sales.find(x=>x.id===id);if(!s)return;
    const list=db.settings.platforms.split(',').map(p=>p.trim()).filter(Boolean);if(!list.includes(s.platform))list.push(s.platform);
    showMenu(btn,'Changer de plateforme',list.map(p=>({label:p,checked:p===s.platform,color:brandColors[p.toLowerCase()]||`hsl(${hue(p)} 45% 42%)`,action:()=>setSale(id,{platform:p},['🏷️','Plateforme modifiée'],p)})));
  }
  if(act==='status'){
    const s=db.sales.find(x=>x.id===id);if(!s)return;const cur=s.paid?'paid':s.delivered?'delivered':'todo',nm=name(s.pid);
    showMenu(btn,'Changer le statut',[
      {label:'À livrer',color:'#e5ad55',checked:cur==='todo',action:()=>setSale(id,{delivered:'',paid:''},['↩️','Statut modifié'],nm)},
      {label:'Livré · à encaisser',color:'#5b8fd0',checked:cur==='delivered',action:()=>cur==='paid'?setSale(id,{paid:''},['↩️','Statut modifié'],nm):markSale(id,'delivered')},
      {label:'Encaissé',color:'#4f9a6c',checked:cur==='paid',action:()=>{if(!db.sales.find(x=>x.id===id).delivered)markSale(id,'delivered');if(db.sales.find(x=>x.id===id).delivered)markSale(id,'paid')}},
      '-',{label:'Ouvrir dans Suivi →',cls:'link',always:true,action:()=>openSuivi('ventes')}]);
  }
  if(act==='receipt'){
    const b=db.buys.find(x=>x.id===id);if(!b)return;
    showMenu(btn,'Réception',[
      {label:'En attente',color:'#e5ad55',checked:!b.received,action:()=>{const before=db;change({...db,buys:db.buys.map(x=>x.id===id?{...x,received:''}:x)});if(db!==before&&window.toast)toast('yellow','↩️','Statut modifié',b.label)}},
      {label:'Reçu',color:'#4f9a6c',checked:!!b.received,action:()=>markBuy(id)},
      '-',{label:'Ouvrir dans Suivi →',cls:'link',always:true,action:()=>openSuivi('achats')}]);
  }
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(b){e.preventDefault();menuFor(b)}});
// Retour à la vente après création d'un produit depuis « + Ajouter un produit »
const submitRowBase=submitRow;
submitRow=function(e,k){
  const before=db,wasEdit=!!edit,pa=pendingAck;submitRowBase(e,k);
  if(pa&&db!==before&&k===pa.k){pendingAck=null;ackAlert(pa.key);go('Accueil');if(window.toast)setTimeout(()=>toast('green','👌','Point vérifié'),0);return}
  if(k==='products'&&buyReturn&&db!==before&&!wasEdit){const r=buyReturn;buyReturn=null;const np=db.products[db.products.length-1];openForm=true;go('Achats');const f=document.querySelector('details.addbox form');
    if(f){setTimeout(()=>f.dispatchEvent(new Event('input')));for(const [key,v] of Object.entries(r.draft)){const el=f.elements[key];if(el&&key!=='received')el.value=v}f.elements.label.value=np?.name||r.name;f.elements.qty?.focus()}}
  if(k==='products'&&saleReturn&&db!==before&&!wasEdit){saleReturn=false;const np=db.products[db.products.length-1];openForm=true;go('Ventes');const sel=document.querySelector('select[name=pid]');if(sel&&np&&!sel.querySelector(`option[value="${CSS.escape(np.id)}"]`)?.disabled){sel.value=np.id;sel.onchange?.()}}
};
const goBase=go;go=function(p){if(p!=='Stock'){saleReturn=false;buyReturn=null}closeMenu();goBase(p)};

// Achats : suggestions de produits pendant la saisie
let buyReturn=null;
const norm=x=>String(x||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
function suggest(q){
  const n=norm(q);if(!n)return [];
  return db.products.map(p=>{const t=norm(p.name),i=t.indexOf(n);return {p,i,score:i===0?0:i>0&&/\W/.test(t[i-1])?1:i>0?2:9}}).filter(x=>x.i>=0).sort((a,b)=>a.score-b.score||a.p.name.localeCompare(b.p.name)).slice(0,6);
}
function hl(name,q){const t=norm(name),i=t.indexOf(norm(q));if(i<0)return esc(name);const L=norm(q).length;return esc(name.slice(0,i))+'<mark>'+esc(name.slice(i,i+L))+'</mark>'+esc(name.slice(i+L))}
function attachSuggest(form){
  const input=form.querySelector('input[name=label]');if(!input)return;
  input.setAttribute('autocomplete','off');input.setAttribute('role','combobox');input.setAttribute('aria-autocomplete','list');
  const box=document.createElement('div');box.className='suggest';box.setAttribute('role','listbox');box.hidden=true;input.after(box);
  let items=[],active=-1;
  const pick=i=>{const it=items[i];if(!it)return;box.hidden=true;it()};
  const draw=()=>{
    const q=input.value,res=suggest(q),known=db.products.some(p=>norm(p.name)===norm(q));items=[];active=-1;
    if(!norm(q)){box.hidden=true;return}
    let h=res.length?'<div class="suggest-title">Produits suggérés</div>':'';
    res.forEach(({p})=>{const st=stock(p.id).available;items.push(()=>{input.value=p.name;input.dispatchEvent(new Event('input'));box.hidden=true;form.querySelector('input[name=qty]')?.focus()});
      h+=`<div class="sg" role="option" data-i="${items.length-1}">${avatar(p.name)}<div><b>${hl(p.name,q)}</b><small>${p.category?esc(p.category)+' · ':''}${st} en stock</small></div></div>`});
    if(!known&&!edit){items.push(()=>{buyReturn={draft:Object.fromEntries(new FormData(form)),name:q.trim()};quickAdd('Stock');const ni=document.querySelector('input[name=name]');const avgNow=(()=>{const g=n=>parseFloat(buyReturn.draft[n])||0,q=parseInt(buyReturn.draft.qty)||0;return q?(q*g('unit')+g('feeShip')+g('feeCustoms')+g('feeOther'))/q:0})();const ui=document.querySelector('form input[name=unit]');if(ui&&avgNow)ui.value=(Math.round(avgNow*100)/100).toFixed(2);if(ni){ni.value=q.trim();document.querySelector('input[name=category]')?.focus()}});
      h+=`<div class="sg add" role="option" data-i="${items.length-1}"><span class="avatar plus-av">${visualIcon('add')}</span><div><b>Ajouter « ${esc(q.trim())} »</b><small>comme nouveau produit</small></div></div>`}
    box.innerHTML=h;box.hidden=!items.length;if(window.translateDom)translateDom(box);
  };
  const setActive=i=>{active=(i+items.length)%items.length;box.querySelectorAll('.sg').forEach((e,j)=>e.classList.toggle('on',j===active))};
  input.addEventListener('input',draw);input.addEventListener('focus',draw);
  input.addEventListener('blur',()=>setTimeout(()=>{if(document.activeElement!==input)box.hidden=true},150));
  input.addEventListener('keydown',e=>{if(box.hidden)return;
    if(e.key==='ArrowDown'){e.preventDefault();setActive(active+1)}else if(e.key==='ArrowUp'){e.preventDefault();setActive(active-1)}
    else if(e.key==='Enter'&&active>=0){e.preventDefault();pick(active)}else if(e.key==='Escape'){box.hidden=true}});
  box.addEventListener('pointerdown',e=>{const el=e.target.closest('.sg');if(el){e.preventDefault();pick(+el.dataset.i)}});
}

// Achats : coût unitaire + frais annexes → coût moyen calculé (non modifiable)
function buyCostFields(f){
  const unit=f.elements.unit,fees=f.elements.fees;if(!unit||!fees)return;
  const en=typeof curLang==='function'&&curLang()==='en';
  unit.closest('label').firstChild.nodeValue='Coût unitaire';
  const feeLabel=fees.closest('label'),old=edit?(edit.fees||0)/100:0,has=edit&&('feeShip' in edit||'feeCustoms' in edit);
  const v=k=>edit&&has?(edit[k]??0):0;
  feeLabel.insertAdjacentHTML('beforebegin',`<label>Frais de livraison<input name="feeShip" type="number" min="0" step="0.01" value="${esc(v('feeShip'))}"></label><label>Frais de douane<input name="feeCustoms" type="number" min="0" step="0.01" value="${esc(v('feeCustoms'))}"></label><label>Autres frais<input name="feeOther" type="number" min="0" step="0.01" value="${esc(has?v('feeOther'):old)}"></label><label class="computed">Coût moyen unitaire<input type="text" readonly tabindex="-1" aria-readonly="true" class="avg-out"><small class="calc"></small></label>`);
  fees.type='hidden';f.appendChild(fees);feeLabel.remove();
  const num=n=>{const x=parseFloat(f.elements[n]?.value);return Number.isFinite(x)&&x>0?x:0};
  const upd=()=>{
    const q=parseInt(f.elements.qty.value)||0,u=num('unit'),fs=num('feeShip'),fc=num('feeCustoms'),fo=num('feeOther'),tf=fs+fc+fo;
    fees.value=(Math.round(tf*100)/100).toFixed(2);
    const out=f.querySelector('.avg-out'),calc=f.querySelector('.calc'),m=x=>money(Math.round(x*100));
    if(q<1){out.value='—';calc.textContent=en?'Enter a quantity of at least 1.':'Renseigne une quantité d’au moins 1.';return}
    const avg=(q*u+tf)/q;out.value=m(avg);
    calc.textContent=en?`(${q} × ${m(u)} + ${m(fs)} shipping + ${m(fc)} customs + ${m(fo)} other) ÷ ${q} = ${m(avg)} · order total ${m(q*u+tf)}`:`(${q} × ${m(u)} + ${m(fs)} livraison + ${m(fc)} douane + ${m(fo)} autres) ÷ ${q} = ${m(avg)} · total commande ${m(q*u+tf)}`;
  };
  f.addEventListener('input',upd);upd();
}
function resetAll(){
  if(!confirm('Effacer définitivement toutes les données de ce navigateur ?'))return;
  const fresh=migrate(blank());if(db.settings.lang)fresh.settings.lang=db.settings.lang;
  if(save(fresh)){platformFilter='';categoryFilter='';period='month';trail=[];page='Accueil';edit=null;render();window.scrollTo(0,0)}
}
const piePalette=['#28735c','#e5ad55','#5b8fd0','#c8553d','#8a6fc4','#9aa79f'];
function groupTop(rows,keyFn,valFn,colorFn,max=5){
  const m=new Map();rows.forEach(r=>{const k=keyFn(r)||'—';m.set(k,(m.get(k)||0)+valFn(r))});
  let d=[...m].map(([label,v])=>({label,v})).filter(x=>x.v>0).sort((a,b)=>b.v-a.v);
  if(d.length>max){const rest=d.slice(max-1);d=d.slice(0,max-1).concat({label:'Autres',v:sum(rest,x=>x.v)})}
  return d.map((x,i)=>({...x,c:x.label==='Autres'?'#b9c2bc':colorFn(x.label,i)}));
}
function donut(title,sub,data,fmt,centerLabel){
  const tot=sum(data,x=>x.v);
  if(!tot)return `<article class="donut-card"><h2>${title}</h2><p class="muted">${sub}</p><div class="empty small">Pas encore de données sur la période.</div></article>`;
  let acc=0;const segs=data.map(x=>{const pct=x.v/tot*100,gap=data.length>1?.6:0,s=`<circle r="15.9155" cx="21" cy="21" fill="none" stroke="${x.c}" stroke-width="6" stroke-dasharray="${Math.max(pct-gap,.1)} ${100-Math.max(pct-gap,.1)}" stroke-dashoffset="${25-acc}"><title>${esc(x.label)} : ${fmt(x.v)} (${Math.round(pct)} %)</title></circle>`;acc+=pct;return s}).join('');
  return `<article class="donut-card"><h2>${title}</h2><p class="muted">${sub}</p><div class="donut-body"><div class="donut"><svg viewBox="0 0 42 42" role="img" aria-label="${esc(title)}"><circle r="15.9155" cx="21" cy="21" fill="none" stroke="#eef2ee" stroke-width="6"/>${segs}</svg><div class="donut-center"><b>${fmt(tot)}</b><small>${centerLabel}</small></div></div><ul class="legend">${data.map(x=>`<li><i style="background:${x.c}"></i><span>${esc(x.label)}</span><b>${Math.round(x.v/tot*100)} %</b></li>`).join('')}</ul></div></article>`;
}
function donuts(){
  const r=realized(),all=filteredSales(),perLabel={month:'ce mois',year:'cette année',all:'tout l’historique'}[period];
  const plat=groupTop(r,s=>s.platform,gross,(l,i)=>brandColors[String(l).toLowerCase()]||piePalette[i%piePalette.length]);
  const cat=groupTop(r,s=>product(s.pid)?.category||'Sans catégorie',gross,(l,i)=>piePalette[i%piePalette.length]);
  const st=[['À livrer',all.filter(s=>!s.delivered),'#e5ad55'],['À encaisser',all.filter(s=>s.delivered&&!s.paid),'#5b8fd0'],['Encaissées',all.filter(s=>s.paid),'#4f9a6c']].map(([label,rows,c])=>({label,v:rows.length,c}));
  return `<div class="donuts">${donut('CA par plateforme','Ventes livrées · '+perLabel,plat,money,'CA')}${donut('CA par catégorie','Ventes livrées · '+perLabel,cat,money,'CA')}${donut('État des ventes','Toutes les ventes enregistrées',st,String,'ventes')}</div>`;
}

render=function(){
  baseRender();
  const main=$('main');
  // Navigation avec icônes
  $('nav').innerHTML=NAV.map(p=>`<button class="${page===p?'active':''}" ${page===p?'aria-current="page"':''} onclick="go('${p}')"><span class="nav-icon">${visualIcon(p)}</span><span>${esc(p)}</span></button>`).join('');
  // Cloche avec pastille
  const al=alerts(),openAl=al.filter(a=>!isAcked(a)),hasErr=openAl.some(a=>a.level==='error');
  $('bell').innerHTML=visualIcon('Notifications')+(openAl.length?`<span class="badge ${hasErr?'err':''}">${openAl.length}</span>`:'');
  $('bell').setAttribute('aria-label',`Notifications : ${openAl.length} alerte${openAl.length>1?'s':''}`);
  if(pendingAck&&!(edit&&edit.id===pendingAck.id))pendingAck=null;
  // Aide repliable
  const help=main.querySelector('aside.help');
  if(help){const txt=help.querySelector('p')?.textContent||'';help.outerHTML=`<details class="help"><summary>Comment utiliser cet écran ?</summary><p>${esc(txt)}</p></details>`}
  // Icône de page à côté du titre
  const h1=main.querySelector('h1');
  if(h1&&page!=='Accueil'&&shapes[page])h1.insertAdjacentHTML('afterbegin',`<span class="title-icon">${visualIcon(page)}</span>`);
  // Cartes de chiffres
  main.querySelectorAll('.grid .card').forEach(c=>{let l=c.querySelector('.muted')?.textContent||'';let k=/stock|articles|invendus/i.test(l)?'Stock':/encaisser/i.test(l)?'clock':/taux|bénéfice/i.test(l)?'Ventes':/achats/i.test(l)?'Achats':'money';c.insertAdjacentHTML('afterbegin',`<span class="metric-icon">${visualIcon(k)}</span>`)});

  if(page==='Achats'){const f=main.querySelector(':scope > form');if(f){f.insertAdjacentHTML('beforeend',`<input type="hidden" name="received" value="${esc(edit?.received||'')}">`);buyCostFields(f);attachSuggest(f)}}
  // Écrans liste : formulaire repliable + liste décorée
  const info=listInfo[page];
  if(info){
    const [k,listTitle,emptyT,emptyP,addT]=info,form=main.querySelector(':scope > form');
    if(form&&!edit){
      const d=document.createElement('details');d.className='addbox';d.open=openForm;
      d.innerHTML=`<summary><span class="plus">${visualIcon('add')}</span>${addT}</summary>`;
      form.replaceWith(d);d.appendChild(form);
    } else if(form&&edit){form.classList.add('editing')}
    const items=[...main.querySelectorAll(':scope > article')];
    const anchor=main.querySelector(':scope > details.addbox, :scope > form');
    if(anchor){
      const n=db[k].length;
      anchor.insertAdjacentHTML('afterend',`<div class="listhead"><h2>${listTitle}</h2><span class="count">${n}</span></div>`+(n?'':`<div class="empty"><strong>${emptyT}</strong>${emptyP}</div>`));
    }
    if(items.length===db[k].length)items.forEach((el,i)=>decorateItem(k,db[k][i],el));
    else items.forEach(el=>el.classList.add('empty'));
  }
  // Ventes : produits en rupture grisés et non sélectionnables (sauf le produit de la vente en cours de modification)
  if(page==='Ventes'){
    const f=main.querySelector('form'),sel=f?.querySelector('select[name=pid]');
    if(sel){
      let firstOk=null;
      [...sel.options].forEach(o=>{const out=stock(o.value).available<=0&&!(edit&&edit.pid===o.value);if(out){o.disabled=true;o.textContent+=' — rupture';o.className='out'}else if(!firstOk)firstOk=o});
      if(!edit){sel.insertAdjacentHTML('beforeend','<option value="__add__" class="addopt">+ Ajouter un produit</option>');
        sel.onchange=()=>{if(sel.value==='__add__'){saleReturn=true;quickAdd('Stock');return}if(f.unit)f.unit.value=stock(sel.value).avg/100}}
      if(sel.selectedOptions[0]?.disabled&&firstOk){sel.value=firstOk.value;if(f.unit)f.unit.value=stock(firstOk.value).avg/100}
      if(!firstOk){const btn=f.querySelector(':scope > button');if(btn)btn.disabled=true;sel.insertAdjacentHTML('afterend','<p class="form-note">Tous tes produits sont en rupture. Ajoute du stock avant d’enregistrer une vente.</p>')}
    }
  }
  if(pendingAck){const f=main.querySelector('form.editing');if(f){f.classList.add('verifying');const b=f.querySelector(':scope > button:not([type=button])');if(b)b.textContent='Confirmer';f.querySelector('h2')?.insertAdjacentHTML('afterend','<p class="verify-note">Vérifie cette ligne, modifie-la si besoin, puis confirme.</p>')}}
  if(page==='Ventes'){const b=main.querySelector(':scope > button:not(.back)');if(b){b.className='pill';b.innerHTML=visualIcon('Suivi')+' Suivre mes ventes'}}

  // Suivi : colonnes colorées
  if(page==='Suivi'){
    const kinds=['todo','delivered','paid'];let i=0,sec=null;
    [...main.children].forEach(el=>{
      if(el.tagName==='H2'){sec=document.createElement('section');sec.className='lane '+kinds[i++];el.replaceWith(sec);
        const m=el.textContent.match(/^(.*) \((\d+)\)$/);sec.innerHTML=`<div class="lanehead"><h2>${esc(m?m[1]:el.textContent)}</h2><span class="count">${m?m[2]:''}</span></div>`;return}
      if(sec&&(el.tagName==='ARTICLE'||el.tagName==='P'))sec.appendChild(el);
    });
    const lanes=[...main.querySelectorAll('.lane')];let w=null;if(lanes.length){w=document.createElement('div');w.className='lanes';lanes[0].before(w);lanes.forEach(l=>w.appendChild(l))}
    if(h1)h1.lastChild.nodeValue='Suivi';
    const pend=db.buys.filter(b=>!b.received),rec=db.buys.filter(b=>b.received),openSales=db.sales.filter(s=>!s.paid).length;
    const seg=`<div class="segmented" role="tablist"><button role="tab" aria-selected="${suiviTab==='ventes'}" class="${suiviTab==='ventes'?'on':''}" onclick="openSuivi('ventes')">${visualIcon('Ventes')}<span>Ventes</span><span class="count">${openSales}</span></button><button role="tab" aria-selected="${suiviTab==='achats'}" class="${suiviTab==='achats'?'on':''}" onclick="openSuivi('achats')">${visualIcon('Achats')}<span>Achats</span><span class="count">${pend.length}</span></button></div>`;
    (main.querySelector('details.help')||h1).insertAdjacentHTML('afterend',seg);
    if(suiviTab==='achats'&&w){
      const hp=main.querySelector('details.help p');if(hp)hp.textContent='Confirme la réception quand ton colis fournisseur arrive, puis ajoute les unités dans Stock.';
      const lane=(t,cls,rows)=>`<section class="lane ${cls}"><div class="lanehead"><h2>${t}</h2><span class="count">${rows.length}</span></div>${rows.length?rows.map(b=>`<article><div class="line"><b>${esc(b.label)} × ${b.qty}</b><b>${money(cost(b))}</b></div><p class="muted">${b.supplier?esc(b.supplier)+' · ':''}Commande : ${esc(b.date)}${b.received?' · Réception : '+esc(b.received):''}</p><div class="actions">${b.received?`<button class="secondary" onclick="markBuy('${b.id}')">Corriger réception</button>`:`<button onclick="markBuy('${b.id}')">Confirmer la réception</button>`}</div></article>`).join(''):'<p class="muted">Aucun achat.</p>'}</section>`;
      w.className='lanes two';w.innerHTML=lane('À réceptionner','todo',pend)+lane('Reçus','paid',rec);
    }
  }

  // Plus : tuiles
  if(page==='Plus'){
    const desc={Notifications:'Anomalies et rappels',Finances:'Dépenses, apports, retraits',Simulateur:'Rentabilité avant achat',Paramètres:'Boutique, objectifs, devise',Sauvegarde:'Exporter / restaurer'};
    const box=main.querySelector('.actions');
    if(box)box.outerHTML='<div class="tiles">'+Object.keys(desc).map(p=>`<button onclick="go('${p}')"><span class="tile-icon">${visualIcon(p)}</span><b>${p}${p==='Notifications'&&openAl.length?` <span class="badge inline ${hasErr?'err':''}">${openAl.length}</span>`:''}</b><small>${desc[p]}</small></button>`).join('')+'</div>';
  }

  // Notifications : icônes
  if(page==='Notifications'){
    main.querySelectorAll('.notice').forEach((n,i)=>{const h=n.querySelector('h2');h.insertAdjacentHTML('afterbegin',`<span class="notice-icon">${visualIcon('alert')}</span>`);if(al[i]&&isAcked(al[i])){n.classList.add('acked');h.insertAdjacentHTML('beforeend',' <span class="chip paid">✓ Vérifié</span>')}});
    if(!al.length){let a=main.querySelector('main article');if(a)a.outerHTML=`<div class="empty ok"><span class="tile-icon">${visualIcon('check')}</span><strong>Tout est en ordre</strong>Aucune anomalie détectée dans tes données.</div>`}
  }

  // Accueil
  if(page==='Accueil'&&h1){
    const hr=new Date().getHours(),hello=hr<5||hr>=18?'Bonsoir':'Bonjour';
    const todo=db.sales.filter(s=>!s.delivered).length,cash=db.sales.filter(s=>s.delivered&&!s.paid).length;
    h1.insertAdjacentHTML('beforebegin',`<p class="eyebrow">${hello} 👋</p>`);
    h1.insertAdjacentHTML('afterend',daily(al)+`<section class="welcome" hidden><div><strong>${todo||cash?`${todo?todo+' colis à envoyer':''}${todo&&cash?' · ':''}${cash?plural(cash,'paiement')+' à encaisser':''}`:'Tout est à jour, bravo !'}</strong><p>Garde le cap sur tes ventes, tes stocks et tes objectifs.</p></div><svg viewBox="0 0 100 80" aria-hidden="true"><rect x="8" y="10" width="84" height="62" rx="12" fill="#fff"/><path d="M20 59h60" stroke="#c8dcd0" stroke-width="2"/><rect x="24" y="43" width="12" height="16" rx="3" fill="#a8c9b0"/><rect x="44" y="32" width="12" height="27" rx="3" fill="#72a78b"/><rect x="64" y="20" width="12" height="39" rx="3" fill="#28735c"/><circle cx="83" cy="12" r="9" fill="#e5ad55"/></svg></section><div class="quick"><button onclick="quickAdd('Ventes')">${visualIcon('add')} Vente</button><button onclick="quickAdd('Achats')">${visualIcon('add')} Achat</button><button class="secondary" onclick="go('Stock')">${visualIcon('Stock')} Stock</button></div>`);
    // Période + filtres regroupés dans une barre
    const per=[...main.children].find(e=>e.tagName==='LABEL'),fil=per?.nextElementSibling;
    if(per&&fil){const bar=document.createElement('div');bar.className='toolbar';per.before(bar);bar.append(per,...fil.children);fil.remove()}
    main.querySelector('section.welcome')?.remove();
    const low=db.products.map(p=>({p,n:stock(p.id).available})).filter(x=>x.n<=x.p.threshold).sort((a,b)=>a.n-b.n);
    if(low.length)main.querySelector('.quick')?.insertAdjacentHTML('afterend',`<article class="watch"><div class="checkhead"><h2>Stocks à surveiller</h2><span class="count">${low.length}</span></div>${low.map(({p,n})=>`<div class="watch-row">${avatar(p.name)}<div><b>${esc(p.name)}</b>${chip(n<=0?'Rupture':plural(n,'disponible')+' · seuil '+p.threshold,'stock '+(n<=0?'out':'low'))}</div><button class="secondary" onclick="openProduct('${esc(p.id)}')">Ouvrir</button></div>`).join('')}</article>`);
    [...main.querySelectorAll('article')].find(a=>a.querySelector('h2')?.textContent==='À faire')?.remove();
  }

  // Sauvegarde : remise à zéro
  if(page==='Sauvegarde')main.insertAdjacentHTML('beforeend',`<article class="danger-zone"><h2>Repartir de zéro</h2><p class="muted">Efface tous les produits, achats, ventes, finances et paramètres de ce navigateur. Pense à exporter une sauvegarde avant.</p><button class="danger" onclick="resetAll()">Effacer toutes les données</button></article>`);

  // Accueil : graphiques en anneau (affichage seul, à partir des fonctions existantes)
  if(page==='Accueil'){
    const target=[...main.querySelectorAll('article')].find(a=>/Évolution sur 6 mois/.test(a.querySelector('h2')?.textContent||''));
    if(target)target.insertAdjacentHTML('beforebegin',donuts());
  }

  // Animation douce au changement d'écran
  if(page!==lastPage){main.classList.remove('enter');void main.offsetWidth;main.classList.add('enter');lastPage=page}
  openForm=false;
};
