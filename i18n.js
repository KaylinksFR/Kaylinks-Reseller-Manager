// V6 — choix de la langue d'affichage. Traduit le texte affiché après chaque rendu, sans toucher aux données ni aux calculs.
// Pour ajouter une langue : ajouter son code dans LANGS, puis une colonne dans T (exact) et RULES (phrases variables).
const LANGS={fr:{name:'Français',locale:'fr-FR'},en:{name:'English',locale:'en-GB'}};
const curLang=()=>{const l=db.settings.lang||((navigator.language||'fr').toLowerCase().startsWith('fr')?'fr':'en');return LANGS[l]?l:'fr'};
window.LOCALE=LANGS[curLang()].locale;

// Textes fixes : français -> anglais
const T={en:{
'Accueil':'Home','Stock':'Stock','Achats':'Purchases','Ventes':'Sales','Plus':'More','Suivi':'Tracking','Notifications':'Notifications','Finances':'Finances','Simulateur':'Simulator','Paramètres':'Settings','Sauvegarde':'Backup',
'Mon stock':'My stock','Suivi des ventes':'Sales tracking','Avant d’acheter':'Before you buy','Ma boutique':'My shop',
'Comment utiliser cet écran ?':'How to use this screen?','Ajouter':'Add','Modifier':'Edit','Supprimer':'Delete','Enregistrer':'Save','Annuler':'Cancel',
'Nom':'Name','Catégorie':'Category','Quantité totale entrée en stock':'Total quantity received','Coût moyen unitaire':'Average unit cost','Prix cible':'Target price','Seuil d’alerte':'Alert threshold',
'Article / commande':'Item / order','Date de commande':'Order date','Quantité':'Quantity','Prix unitaire':'Unit price','Frais totaux':'Total fees','Fournisseur':'Supplier','Notes':'Notes',
'Produit':'Product','Date de vente':'Sale date','Plateforme':'Platform','Prix de vente unitaire':'Unit sale price','Coût unitaire retenu':'Unit cost used','Suivi / notes':'Tracking / notes',
'Type':'Type','Date':'Date','Libellé':'Label','Montant':'Amount','Dépense':'Expense','Apport':'Deposit','Retrait':'Withdrawal',
'Quantité achetée':'Quantity bought','Coût unitaire':'Unit cost','Frais d’achat totaux':'Total purchase fees','Frais de vente unitaires':'Selling fees per unit','Quantité vendue prévue':'Expected quantity sold',
'Investissement':'Investment','Bénéfice potentiel':'Potential profit','Ventes pour récupérer la mise':'Sales to break even','Valeur des invendus':'Unsold stock value','Trésorerie nette':'Net cash','Impossible':'Impossible','Vérifie les quantités.':'Check the quantities.',
'Nom boutique':'Shop name','Devise':'Currency','Trésorerie initiale':'Opening cash','Objectif bénéfice mensuel':'Monthly profit goal','Objectif CA mensuel':'Monthly revenue goal','Objectif articles livrés':'Delivered items goal','Objectif trésorerie':'Cash goal','Alerte livraison après (jours)':'Delivery alert after (days)','Alerte encaissement après (jours)':'Payment alert after (days)','Plateformes (séparées par virgules)':'Platforms (comma-separated)','Changer la devise ne convertit pas les montants.':'Changing the currency does not convert amounts.',
'Les données restent dans ce navigateur. Sauvegarde-les régulièrement.':'Your data stays in this browser. Back it up regularly.','Exporter JSON':'Export JSON','Restaurer une sauvegarde':'Restore a backup',
'Ajoute d’abord un produit dans Stock.':'Add a product in Stock first.','Suivre mes ventes':'Track my sales',
'À livrer':'To ship','À encaisser':'To collect','Encaissées':'Collected','Encaissé':'Collected','Livré · à encaisser':'Delivered · to collect','Aucune vente.':'No sales.',
'Confirmer la livraison':'Confirm delivery','Confirmer l’encaissement':'Confirm payment','Corriger livraison':'Fix delivery date','Corriger encaissement':'Fix payment date',
'Rupture':'Out of stock','Sans catégorie':'Uncategorized','Coût moyen':'Avg cost','Marge visée':'Target margin','Marge directe':'Direct margin',
'Mes produits':'My products','Mes achats':'My purchases','Mes ventes':'My sales','Mes mouvements':'My transactions',
'Aucun produit pour l’instant':'No products yet','Ajoute ton premier article pour suivre ton stock.':'Add your first item to track your stock.','Aucun achat enregistré':'No purchases recorded','Note ici chaque commande payée à un fournisseur.':'Record each order paid to a supplier here.','Aucune vente pour l’instant':'No sales yet','Ta première vente apparaîtra ici.':'Your first sale will appear here.','Aucun mouvement':'No transactions','Dépenses, apports et retraits apparaîtront ici.':'Expenses, deposits and withdrawals will appear here.',
'Ajouter un produit':'Add a product','Enregistrer un achat':'Record a purchase','Enregistrer une vente':'Record a sale','Ajouter un mouvement':'Add a transaction',
'Livraisons et encaissements':'Deliveries and payments','Anomalies et rappels':'Issues and reminders','Dépenses, apports, retraits':'Expenses, deposits, withdrawals','Rentabilité avant achat':'Profitability before buying','Boutique, objectifs, devise':'Shop, goals, currency','Exporter / restaurer':'Export / restore',
'Stock négatif':'Negative stock','Stock faible':'Low stock','Stock invalide':'Invalid stock','Produit introuvable':'Product not found','Montant ou quantité invalide':'Invalid amount or quantity','Coût à vérifier':'Cost to check','Dates incohérentes':'Inconsistent dates','Vente à perte':'Sale at a loss','Livraison à vérifier':'Delivery to check','Encaissement à vérifier':'Payment to check','Achat invalide':'Invalid purchase','Finance invalide':'Invalid finance entry','Doublon possible':'Possible duplicate','Trésorerie négative':'Negative cash',
'Contrôles recalculés après chaque modification. Les doublons et retards sont des alertes, pas des erreurs certaines.':'Checks are recalculated after every change. Duplicates and delays are warnings, not confirmed errors.',
'Vérifier la ligne →':'Check this row →','Voir les finances':'View finances','Aucune anomalie détectée.':'No issues found.','Tout est en ordre':'All good','Aucune anomalie détectée dans tes données.':'No issues found in your data.',
'Période':'Period','Ce mois':'This month','Cette année':'This year','Tout l’historique':'All time','Toutes':'All',
'Marge directe filtrée':'Filtered direct margin','Bénéfice réalisé avant impôts':'Realized profit before tax','Chiffre d’affaires':'Revenue','Articles livrés':'Items delivered','Taux de marque':'Margin rate','Panier moyen':'Average basket','Trésorerie globale':'Total cash','À encaisser (global)':'To collect (total)','Stock physique global':'Total physical stock','Valeur indicative globale':'Estimated stock value','Achats (période, global)':'Purchases (period, total)',
'À faire':'To do','Objectifs du mois':'Monthly goals','Bénéfice':'Profit','Trésorerie actuelle':'Current cash',
'Évolution sur 6 mois':'Last 6 months','CA (vert foncé) · marge directe (vert clair) · pertes (rouge)':'Revenue (dark green) · direct margin (light green) · losses (red)',
'Rentabilité par produit':'Profitability by product','Rentabilité par plateforme':'Profitability by platform','Ventes livrées · marge directe hors dépenses générales':'Delivered sales · direct margin excluding overheads','Qté':'Qty','CA':'Revenue','Marge':'Margin','Taux':'Rate','Aucune vente livrée sur la période.':'No delivered sales in this period.',
'Bonjour 👋':'Hello 👋','Bonsoir 👋':'Good evening 👋','Tout est à jour, bravo !':'All up to date, well done!','Garde le cap sur tes ventes, tes stocks et tes objectifs.':'Keep track of your sales, stock and goals.','Vente':'Sale','Achat':'Purchase',
'CA par plateforme':'Revenue by platform','CA par catégorie':'Revenue by category','État des ventes':'Sales status','Toutes les ventes enregistrées':'All recorded sales','ventes':'sales','Autres':'Others','Pas encore de données sur la période.':'No data for this period yet.',
'· STOCKS & VENTES':'· STOCK & SALES','Langue / Language':'Langue / Language',
// Aide de chaque écran
'Vérifie les lignes signalées. Les alertes disparaissent après correction lorsque leur cause est résolue.':'Check the flagged rows. Alerts disappear once their cause is fixed.',
'Choisis une période pour consulter tes résultats. Ouvre le suivi pour confirmer les livraisons et les encaissements.':'Choose a period to see your results. Open tracking to confirm deliveries and payments.',
'À réception, crée un produit ou augmente sa quantité totale entrée. Actualise le coût moyen si nécessaire. Ne déduis pas les ventes une seconde fois.':'When goods arrive, create a product or increase its total quantity received. Update the average cost if needed. Do not deduct sales a second time.',
'Enregistre chaque commande payée ici. À réception, ajoute les unités dans Stock : aucun stock automatique.':'Record each paid order here. When it arrives, add the units in Stock: stock is not updated automatically.',
'Sélectionne un produit, sa plateforme et son prix. Le stock baisse immédiatement. Termine la transaction dans Suivi des ventes.':'Select a product, its platform and its price. Stock goes down immediately. Finish the transaction in Sales tracking.',
'1. Confirme la livraison quand le client reçoit son article. 2. Confirme l’encaissement lorsque tu reçois réellement l’argent.':'1. Confirm delivery when the buyer receives the item. 2. Confirm payment when you actually receive the money.',
'Accède aux outils complémentaires et aux réglages de ton activité.':'Access extra tools and your business settings.',
'Enregistre les dépenses hors achats, les apports et les retraits. Ne ressaisis pas les achats ou ventes déjà enregistrés.':'Record expenses other than purchases, deposits and withdrawals. Do not re-enter purchases or sales already recorded.',
'Renseigne les coûts, le prix et la quantité prévue pour estimer la rentabilité. Aucun impact sur tes données.':'Enter costs, price and expected quantity to estimate profitability. Your data is not affected.',
'Personnalise ta boutique, tes plateformes et ta devise. La trésorerie initiale correspond au solde de départ.':'Customize your shop, platforms and currency. Opening cash is your starting balance.',
'Exporte régulièrement un fichier JSON. Restaurer une sauvegarde remplace les données actuelles.':'Export a JSON file regularly. Restoring a backup replaces the current data.',
// Messages (alertes, confirmations)
'Stock insuffisant : opération refusée.':'Not enough stock: operation refused.','Produit lié à des transactions.':'This product is linked to transactions.','Supprimer cette opération ?':'Delete this entry?','Quantité ou date invalide.':'Invalid quantity or date.','Date de vente incohérente.':'Inconsistent sale date.','Date incohérente.':'Inconsistent date.','Date de livraison (AAAA-MM-JJ)':'Delivery date (YYYY-MM-DD)','Date de encaissement (AAAA-MM-JJ)':'Payment date (YYYY-MM-DD)','Remplacer les données actuelles ?':'Replace the current data?','Frais de livraison':'Shipping fees','Frais de douane':'Customs fees','Autres frais':'Other fees','Confirmer':'Confirm','Point vérifié':'Item checked','✓ Vérifié':'✓ Checked','Stocks à surveiller':'Stock to watch','Ouvrir':'Open','Vérifie cette ligne, modifie-la si besoin, puis confirme.':'Check this row, edit it if needed, then confirm.','Produits suggérés':'Suggested products','comme nouveau produit':'as a new product','Changer de plateforme':'Change platform','Changer le statut':'Change status','Ouvrir dans Suivi →':'Open in Tracking →','Plateforme modifiée':'Platform updated','Statut modifié':'Status updated','Réception':'Receipt','Reçu':'Received','+ Ajouter un produit':'+ Add a product','Tous tes produits sont en rupture. Ajoute du stock avant d’enregistrer une vente.':'All your products are out of stock. Add stock before recording a sale.','Confirme la réception quand ton colis fournisseur arrive, puis ajoute les unités dans Stock.':'Confirm receipt when your supplier parcel arrives, then add the units in Stock.','À réceptionner':'To receive','Reçus':'Received','Confirmer la réception':'Confirm receipt','Corriger réception':'Fix receipt date','Aucun achat.':'No purchases.','En attente':'Pending','Date de réception (AAAA-MM-JJ)':'Receipt date (YYYY-MM-DD)','Réception enregistrée. Ajouter maintenant les unités dans Stock ?':'Receipt saved. Add the units to Stock now?',
'Ta check-list du jour':'Your daily checklist','Vu ✓':'Done ✓','Arrivages à vérifier':'Deliveries to check','Colis à envoyer':'Parcels to ship','Paiements à encaisser':'Payments to collect','Rien en attente':'Nothing pending','Vérifier':'Check','Corriger →':'Fix →','Points à vérifier':'Items to check','Aucune anomalie dans tes données.':'No issues in your data.','Check-list du jour vue':'Daily checklist done','Rouvrir':'Reopen','Repartir de zéro':'Start from scratch','Efface tous les produits, achats, ventes, finances et paramètres de ce navigateur. Pense à exporter une sauvegarde avant.':'Deletes all products, purchases, sales, finances and settings from this browser. Export a backup first.','Effacer toutes les données':'Delete all data','Effacer définitivement toutes les données de ce navigateur ?':'Permanently delete all data from this browser?','Sauvegarde invalide.':'Invalid backup.'
}};

// Phrases avec des valeurs variables
const per={'ce mois':'this month','cette année':'this year','tout l’historique':'all time'};
const pl=(n,w)=>`${n} ${w}${+n>1?'s':''}`;
const RULES={en:[
[/^(\d+) disponibles?$/,(_,n)=>`${n} available`],
[/(\d+) colis à envoyer/g,(_,n)=>`${pl(n,'parcel')} to ship`],
[/(\d+) paiements? à encaisser/g,(_,n)=>`${pl(n,'payment')} to collect`],
[/(\d+) à livrer · (\d+) à encaisser/,'$1 to ship · $2 to collect'],
[/^(\d+) alertes?$/,(_,n)=>pl(n,'alert')],
[/^Notifications : (\d+) alertes?$/,(_,n)=>`Notifications: ${pl(n,'alert')}`],
[/^Retour · (.+)$/,(_,p)=>'Back · '+(T.en[p]||p)],[/^Retour vers (.+)$/,(_,p)=>'Back to '+(T.en[p]||p)],
[/Ventes livrées · (ce mois|cette année|tout l’historique)/,(_,p)=>'Delivered sales · '+per[p]],
[/^(.+) — rupture$/,'$1 — out of stock'],[/^Ajouter « (.+) »$/,'Add “$1”'],[/^(.+ · )?(-?\d+) en stock$/,(_,a,n)=>`${a||''}${n} in stock`],[/^(\d+) disponibles? · seuil (\d+)$/,'$1 available · threshold $2'],[/Vente : /g,'Sale: '],[/Commande : /g,'Ordered: '],[/Réception : /g,'Received: '],[/^Reçu · (.+)$/,'Received · $1'],[/^(\d+) achats? en attente de réception$/,(_,n)=>`${pl(n,'purchase')} awaiting receipt`],[/^(\d+) ventes? à livrer$/,(_,n)=>`${pl(n,'sale')} to ship`],[/^Voir les (\d+) autres →$/,'See $1 more →'],[/Livraison : /g,'Delivered: '],[/Encaissement : /g,'Collected: '],
[/ · Non défini/g,' · Not set'],[/ · Reste /g,' · Remaining '],[/ · Atteint/g,' · Reached'],
[/Produit supprimé/g,'Deleted product'],[/Sauvegarde impossible : /,'Save failed: '],
[/ : (\d+) entrées, (\d+) vendues, reste /,': $1 in, $2 sold, left '],
[/ : (-?\d+) unités, seuil (\d+)\./,(_,n,t)=>`: ${n} unit${Math.abs(n)===1?"":"s"}, threshold ${t}.`],
[/(\d{4}-\d{2}-\d{2}) : /g,'$1: '],
[/quantité ou coût invalide\./,'invalid quantity or cost.'],[/référence produit absente du stock\./,'product missing from stock.'],
[/vérifie quantité, prix, coût et frais\./,'check quantity, price, cost and fees.'],[/coût unitaire nul ou absent\./,'unit cost missing or zero.'],
[/vente ([^,]+), livraison ([^,]+), encaissement (.+)\./,(_,a,b,c)=>`sale ${a}, delivery ${b.replace('absente','none')}, payment ${c.replace('absent','none')}.`],
[/recette nette (.+), coût (.+), perte (.+)\./,'net revenue $1, cost $2, loss $3.'],
[/(\d+) jours depuis la vente\./,(_,n)=>`${pl(n,'day')} since the sale.`],
[/(\d+) jours depuis la livraison, (.+) attendus\./,(_,n,m)=>`${pl(n,'day')} since delivery, ${m} expected.`],
[/date, quantité ou montant incorrect\./,'incorrect date, quantity or amount.'],[/date, type ou montant incorrect\./,'incorrect date, type or amount.'],
[/ : mêmes champs qu’une autre ligne\./,': same fields as another row.'],
[/Solde (.+) : sorties supérieures aux ressources\./,'Balance $1: outflows exceed resources.']
]};

function tr(s){
  const l=curLang();if(l==='fr'||!s||!s.trim())return s;
  const m=s.match(/^(\s*)([\s\S]*?)(\s*)$/),core=m[2],dict=T[l]||{};
  if(dict[core]!==undefined)return m[1]+dict[core]+m[3];
  let out=core;for(const [re,r] of RULES[l]||[])out=out.replace(re,r);return m[1]+out+m[3];
}
function translateDom(root){
  if(curLang()==='fr')return;
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>/^(SCRIPT|STYLE)$/.test(n.parentNode?.nodeName)?2:1});
  let n;while((n=w.nextNode())){const v=tr(n.nodeValue);if(v!==n.nodeValue)n.nodeValue=v}
  root.querySelectorAll('[aria-label],[placeholder]').forEach(e=>{for(const a of ['aria-label','placeholder'])if(e.hasAttribute(a))e.setAttribute(a,tr(e.getAttribute(a)))});
}
function langField(){
  const v=curLang();
  return `<label>Langue / Language<select name="lang">${Object.entries(LANGS).map(([k,x])=>`<option value="${k}" ${k===v?'selected':''}>${x.name}</option>`).join('')}</select></label>`;
}

// Boîtes de dialogue du navigateur
const _alert=window.alert.bind(window),_confirm=window.confirm.bind(window),_prompt=window.prompt.bind(window);
window.alert=m=>_alert(tr(String(m)));window.confirm=m=>_confirm(tr(String(m)));window.prompt=(m,d)=>_prompt(tr(String(m)),d);

const visualRender=render;
render=function(){
  window.LOCALE=LANGS[curLang()].locale;document.documentElement.lang=curLang();
  visualRender();
  if(page==='Paramètres'){const f=$('main').querySelector('form');const b=f?.querySelector(':scope > button');if(b)b.insertAdjacentHTML('beforebegin',langField())}
  translateDom(document.body);
};
const baseSimulate=simulate;
simulate=function(){baseSimulate();translateDom($('result'))};
