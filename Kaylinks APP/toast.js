// V9 — notifications éphémères (toasts). Affichage seul : elles observent les actions existantes sans les modifier.
Object.assign(T.en,{
'Encaissement enregistré':'Payment received','Date d’encaissement corrigée':'Payment date updated','Livraison confirmée':'Delivery confirmed','Date de livraison corrigée':'Delivery date updated',
'Vente enregistrée':'Sale recorded','Vente modifiée':'Sale updated','Achat enregistré':'Purchase recorded','Achat modifié':'Purchase updated','Réception confirmée':'Receipt confirmed','Date de réception corrigée':'Receipt date updated',
'Produit enregistré':'Product saved','Stock mis à jour':'Stock updated','Mouvement enregistré':'Transaction recorded','Mouvement modifié':'Transaction updated','Élément supprimé':'Item deleted','Paramètres enregistrés':'Settings saved','Date refusée':'Date rejected','Suppression impossible':'Cannot delete','Fermer':'Close'});
RULES.en.push([/^(.+) · (-?\d+) en stock$/,(_,a,n)=>`${a} · ${n} in stock`]);

function toast(kind,emoji,title,sub=''){
  let box=document.getElementById('toasts');
  if(!box){box=document.createElement('div');box.id='toasts';box.setAttribute('aria-live','polite');document.body.appendChild(box)}
  const t=document.createElement('div');t.className='toast '+kind;t.setAttribute('role','status');
  t.innerHTML=`<span class="toast-emoji" aria-hidden="true">${emoji}</span><div><b>${esc(tr(title))}</b>${sub?`<small>${esc(tr(sub))}</small>`:''}</div><button aria-label="${esc(tr('Fermer'))}">×</button>`;
  const close=()=>{if(t.classList.contains('out'))return;t.classList.add('out');setTimeout(()=>t.remove(),260)};
  t.querySelector('button').onclick=close;
  box.appendChild(t);while(box.children.length>3)box.firstElementChild.remove();
  setTimeout(close,kind==='red'?6500:3400);
}
const stockLine=pid=>`${name(pid)} · ${stock(pid).available} en stock`;

// Encaissement / livraison
const baseMarkSale=markSale;
markSale=function(id,stage){
  const before=db.sales.find(x=>x.id===id),was=before?.[stage];baseMarkSale(id,stage);
  const s=db.sales.find(x=>x.id===id);if(!s||s[stage]===was)return;
  if(stage==='paid')was?toast('green','🗓️','Date d’encaissement corrigée',name(s.pid)):toast('green','💶','Encaissement enregistré',`+${money(net(s))} · ${name(s.pid)}`);
  else was?toast('green','🗓️','Date de livraison corrigée',name(s.pid)):toast('green','📦','Livraison confirmée',name(s.pid));
};
// Ajouts et modifications
const baseSubmitRow=submitRow;
submitRow=function(e,k){
  const before=db,wasEdit=!!edit;baseSubmitRow(e,k);if(db===before)return;
  const x=db[k][db[k].length-1];if(!x)return;
  if(k==='products')wasEdit?toast('green','✅','Stock mis à jour',stockLine(x.id)):toast('green','🏷️','Produit enregistré',stockLine(x.id));
  if(k==='buys')toast('yellow',wasEdit?'✏️':'🛒',wasEdit?'Achat modifié':'Achat enregistré',`−${money(cost(x))} · ${x.label}`);
  if(k==='sales'){toast('green',wasEdit?'✏️':'🎉',wasEdit?'Vente modifiée':'Vente enregistrée',`+${money(net(x))} · ${name(x.pid)}`);toast('mint','📦','Stock mis à jour',stockLine(x.pid))}
  if(k==='finance')toast('mint','💳',wasEdit?'Mouvement modifié':'Mouvement enregistré',`${x.type==='deposit'?'+':'−'}${money(x.amount)} · ${x.name}`);
};
const baseRemove=remove;
remove=function(k,id){const before=db;baseRemove(k,id);if(db!==before)toast('mint','🗑️','Élément supprimé')};
const baseSettings=settings;
settings=function(e){const before=db;baseSettings(e);if(db!==before)toast('mint','⚙️','Paramètres enregistrés')};
