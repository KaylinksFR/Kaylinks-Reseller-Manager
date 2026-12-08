// V14 — garde-fous : chaque enregistrement est vérifié AVANT d'être sauvegardé.
// Bloquant = ce qui créerait une anomalie (stock négatif, rupture, dates incohérentes, montants invalides…).
// Avertissement = ce qui est possible mais suspect (vente à perte, doublon…) : il faut confirmer.
const L=(fr,en)=>typeof curLang==='function'&&curLang()==='en'?en:fr;
const un=(n,fr,en)=>L(`${n} ${fr}${Math.abs(n)>1?'s':''}`,`${n} ${en}${Math.abs(n)===1?'':'s'}`);
const isDate=d=>/^\d{4}-\d{2}-\d{2}$/.test(d||'')&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d;
const fmtDay=d=>fmtD(d)||d;
function refuse(title,msg){if(window.toast)toast('red','⛔',title,msg);else alert(title+'\n'+msg)}

function candidate(form,k){
  const x=Object.fromEntries(new FormData(form));x.id=edit?.id||'__new__';
  for(const key of ['qty','threshold'])if(key in x)x[key]=Number(x[key]);
  for(const key of ['unit','price','fees','amount'])if(key in x)x[key]=x[key]===''?NaN:cents(x[key]);
  if(k==='sales'){x.delivered=edit?.delivered||'';x.paid=edit?.paid||''}
  return x;
}
function checkRow(k,x){
  const E=[],W=[],err=(m,f)=>E.push({m,f}),warn=m=>W.push(m);
  const money0=(v,f,label)=>{if(!Number.isFinite(v)||v<0)err(L(`${label} doit être un montant positif ou nul.`,`${label} must be zero or a positive amount.`),f)};
  const dateChk=(d,f,label)=>{if(!isDate(d))err(L(`${label} est invalide.`,`${label} is invalid.`),f);else if(d>today())err(L(`${label} ne peut pas être dans le futur.`,`${label} cannot be in the future.`),f)};
  const dup=keys=>db[k].some(y=>y.id!==x.id&&keys.every(t=>String(y[t]??'')===String(x[t]??'')));

  if(k==='products'){
    const sold=sum(db.sales.filter(s=>s.pid===x.id),s=>s.qty);
    if(!x.name?.trim())err(L('Le nom du produit est obligatoire.','The product name is required.'),'name');
    else{const same=db.products.find(p=>p.id!==x.id&&norm(p.name)===norm(x.name));if(same)err(L(`Le produit « ${same.name} » existe déjà. Modifie-le dans la liste plutôt que d’en créer un second.`,`“${same.name}” already exists. Edit it in the list instead of creating a second one.`),'name')}
    if(!Number.isInteger(x.qty)||x.qty<0)err(L('La quantité doit être un nombre entier positif ou nul.','Quantity must be a whole number of zero or more.'),'qty');
    else if(x.qty<sold)err(L(`${un(sold,'unité','unit')} de ce produit déjà vendue${sold>1?'s':''} : la quantité totale entrée ne peut pas être inférieure à ${sold}, sinon le stock deviendrait négatif.`,`${un(sold,'unit','unit')} of this product already sold: total quantity cannot be lower than ${sold}, or stock would go negative.`),'qty');
    if(!Number.isInteger(x.threshold)||x.threshold<0)err(L('Le seuil d’alerte doit être un nombre entier positif ou nul.','The alert threshold must be a whole number of zero or more.'),'threshold');
    money0(x.unit,'unit',L('Le coût moyen','The average cost'));money0(x.price,'price',L('Le prix cible','The target price'));
    if(!E.length&&x.price>0&&x.price<x.unit)warn(L(`Le prix cible (${money(x.price)}) est inférieur au coût moyen (${money(x.unit)}) : chaque vente serait à perte.`,`Target price (${money(x.price)}) is below average cost (${money(x.unit)}): every sale would lose money.`));
  }
  if(k==='sales'){
    const p=product(x.pid);
    if(!p)err(L('Choisis un produit existant.','Choose an existing product.'),'pid');
    if(!Number.isInteger(x.qty)||x.qty<1)err(L('La quantité vendue doit être un nombre entier d’au moins 1.','Quantity sold must be a whole number of at least 1.'),'qty');
    else if(p){
      const avail=p.qty-sum(db.sales.filter(s=>s.pid===p.id&&s.id!==x.id),s=>s.qty);
      if(avail<=0)err(L(`Le produit « ${p.name} » ne peut pas être vendu car il est en rupture de stock. Ajoute d’abord des unités dans Stock.`,`“${p.name}” cannot be sold because it is out of stock. Add units in Stock first.`),'pid');
      else if(x.qty>avail)err(L(`Il ne reste que ${un(avail,'unité','unit')} de « ${p.name} » : impossible d’en vendre ${x.qty}.`,`Only ${un(avail,'unit','unit')} of “${p.name}” left: you cannot sell ${x.qty}.`),'qty');
    }
    dateChk(x.date,'date',L('La date de vente','The sale date'));
    if(isDate(x.date)&&x.delivered&&x.date>x.delivered)err(L(`La date de vente ne peut pas être après la livraison déjà confirmée (${fmtDay(x.delivered)}).`,`The sale date cannot be after the confirmed delivery (${fmtDay(x.delivered)}).`),'date');
    if(!x.platform)err(L('Choisis une plateforme.','Choose a platform.'),'platform');
    money0(x.price,'price',L('Le prix de vente','The sale price'));money0(x.fees,'fees',L('Les frais','Fees'));money0(x.unit,'unit',L('Le coût unitaire','The unit cost'));
    if(!E.length){
      if(x.price===0)warn(L('Le prix de vente est à 0 €.','The sale price is zero.'));
      if(x.unit===0)warn(L('Le coût unitaire est à 0 : la marge sera surestimée.','Unit cost is zero: the margin will be overstated.'));
      if(profit(x)<0)warn(L(`Cette vente est à perte : tu perds ${money(-profit(x))} (recette nette ${money(net(x))}, coût ${money(x.qty*x.unit)}).`,`This sale loses money: ${money(-profit(x))} (net revenue ${money(net(x))}, cost ${money(x.qty*x.unit)}).`));
      if(dup(['pid','date','qty','platform','price','fees']))warn(L('Une vente identique existe déjà (même produit, date, quantité, plateforme, prix et frais).','An identical sale already exists (same product, date, quantity, platform, price and fees).'));
    }
  }
  if(k==='buys'){
    if(!x.label?.trim())err(L('Indique l’article ou la commande.','Enter the item or order.'),'label');
    if(!Number.isInteger(x.qty)||x.qty<1)err(L('La quantité achetée doit être un nombre entier d’au moins 1.','Quantity bought must be a whole number of at least 1.'),'qty');
    dateChk(x.date,'date',L('La date de commande','The order date'));
    if(isDate(x.date)&&x.received&&x.date>x.received)err(L(`La date de commande ne peut pas être après la réception déjà confirmée (${fmtDay(x.received)}).`,`The order date cannot be after the confirmed receipt (${fmtDay(x.received)}).`),'date');
    money0(x.unit,'unit',L('Le prix unitaire','The unit price'));money0(x.fees,'fees',L('Les frais','Fees'));
    if(!E.length){
      if(cost(x)===0)warn(L('Le montant total de cet achat est à 0 €.','This purchase totals zero.'));
      if(dup(['label','date','qty','supplier','unit','fees']))warn(L('Un achat identique existe déjà.','An identical purchase already exists.'));
    }
  }
  if(k==='finance'){
    if(!x.name?.trim())err(L('Indique un libellé.','Enter a label.'),'name');
    if(!['expense','deposit','withdraw'].includes(x.type))err(L('Choisis un type.','Choose a type.'),'type');
    dateChk(x.date,'date',L('La date','The date'));
    if(!Number.isFinite(x.amount)||x.amount<=0)err(L('Le montant doit être supérieur à 0.','The amount must be greater than 0.'),'amount');
    if(!E.length){
      const sign=f=>f?f.amount*(f.type==='deposit'?1:-1):0,after=cashNow()-sign(edit)+sign(x);
      if(after<0&&x.type!=='deposit')warn(L(`Ta trésorerie passerait à ${money(after)}.`,`Your cash would drop to ${money(after)}.`));
      if(dup(['name','date','type','amount']))warn(L('Un mouvement identique existe déjà.','An identical transaction already exists.'));
    }
  }
  return {E,W};
}
function showIssues(form,E,W){
  form.querySelector('.form-issues')?.remove();form.querySelectorAll('.invalid').forEach(e=>e.classList.remove('invalid'));
  if(!E.length&&!W.length)return;
  const box=document.createElement('div');box.className='form-issues '+(E.length?'error':'warning');box.setAttribute('role','alert');
  box.innerHTML=`<strong>${E.length?L('Enregistrement impossible','Cannot save'):L('À vérifier avant d’enregistrer','Check before saving')}</strong><ul>${(E.length?E.map(x=>x.m):W).map(m=>`<li>${esc(m)}</li>`).join('')}</ul>${E.length?'':`<small>${L('Si c’est bien voulu, clique sur « Enregistrer quand même ».','If this is intended, click “Save anyway”.')}</small>`}`;
  const sub=form.querySelector(':scope > button:not([type=button])');if(sub)sub.before(box);else form.append(box);
  E.forEach(x=>{const el=form.elements[x.f];if(el){el.classList.add('invalid');el.addEventListener('input',()=>el.classList.remove('invalid'),{once:true})}});
  const btn=form.querySelector(':scope > button:not([type=button])');
  if(btn){if(!btn.dataset.label)btn.dataset.label=btn.textContent;btn.textContent=E.length?btn.dataset.label:L('Enregistrer quand même','Save anyway');btn.classList.toggle('force',!E.length)}
  box.scrollIntoView({block:'nearest',behavior:'smooth'});
}
const guardBase=submitRow;
submitRow=function(e,k){
  const form=e.target,x=candidate(form,k),{E,W}=checkRow(k,x),sig=JSON.stringify(W);
  if(E.length){e.preventDefault();delete form.dataset.force;showIssues(form,E,[]);return}
  if(W.length&&form.dataset.force!==sig){e.preventDefault();form.dataset.force=sig;showIssues(form,[],W);return}
  guardBase(e,k);
};
// Formulaire modifié après un avertissement : on revérifie
document.addEventListener('input',e=>{const f=e.target.closest?.('form');if(f?.dataset.force){delete f.dataset.force;const b=f.querySelector(':scope > button.force');if(b){b.textContent=b.dataset.label;b.classList.remove('force')}f.querySelector('.form-issues.warning')?.remove()}});

// Dates de livraison / encaissement : messages explicites
markSale=function(id,stage){
  const s=db.sales.find(x=>x.id===id);if(!s)return;
  const label=stage==='delivered'?'livraison':'encaissement',v=prompt('Date de '+label+' (AAAA-MM-JJ)',s[stage]||today());if(v===null)return;
  const what=stage==='delivered'?L('La livraison','Delivery'):L('L’encaissement','Payment');let m='';
  if(!isDate(v))m=L('Format attendu : AAAA-MM-JJ, par exemple '+today()+'.','Expected format: YYYY-MM-DD, for example '+today()+'.');
  else if(v>today())m=L(`${what} ne peut pas être dans le futur.`,`${what} cannot be in the future.`);
  else if(v<s.date)m=L(`${what} ne peut pas être avant la vente (${fmtDay(s.date)}).`,`${what} cannot be before the sale (${fmtDay(s.date)}).`);
  else if(stage==='paid'&&!s.delivered)m=L('La vente doit d’abord être marquée comme livrée.','The sale must be marked as delivered first.');
  else if(stage==='paid'&&v<s.delivered)m=L(`L’encaissement ne peut pas être avant la livraison (${fmtDay(s.delivered)}).`,`Payment cannot be before delivery (${fmtDay(s.delivered)}).`);
  else if(stage==='delivered'&&s.paid&&v>s.paid)m=L(`La livraison ne peut pas être après l’encaissement (${fmtDay(s.paid)}).`,`Delivery cannot be after payment (${fmtDay(s.paid)}).`);
  if(m){refuse(L('Date refusée','Date rejected'),m);return}
  change({...db,sales:db.sales.map(x=>x.id===id?{...x,[stage]:v}:x)});
};
// Date de réception
const markBuyGuard=markBuy;
markBuy=function(id){
  const b=db.buys.find(x=>x.id===id);if(!b)return;const realPrompt=window.prompt;let bad='';
  window.prompt=(m,d)=>{window.prompt=realPrompt;const v=realPrompt(m,d);if(v===null)return v;
    if(!isDate(v))bad=L('Format attendu : AAAA-MM-JJ, par exemple '+today()+'.','Expected format: YYYY-MM-DD, for example '+today()+'.');
    else if(v>today())bad=L('La réception ne peut pas être dans le futur.','Receipt cannot be in the future.');
    else if(v<b.date)bad=L(`La réception ne peut pas être avant la commande (${fmtDay(b.date)}).`,`Receipt cannot be before the order (${fmtDay(b.date)}).`);
    return bad?null:v};
  try{markBuyGuard(id)}finally{window.prompt=realPrompt}
  if(bad)refuse(L('Date refusée','Date rejected'),bad);
};
// Suppression : explication si impossible
const removeGuard=remove;
remove=function(k,id){
  if(k==='products'){const n=db.sales.filter(s=>s.pid===id).length;if(n){refuse(L('Suppression impossible','Cannot delete'),L(`« ${name(id)} » a ${n} vente${n>1?'s':''} enregistrée${n>1?'s':''} : supprime-${n>1?'les':'la'} d’abord dans Ventes.`,`“${name(id)}” has ${n} sale${n>1?'s':''} recorded: delete ${n>1?'them':'it'} in Sales first.`));return}}
  removeGuard(k,id);
};
