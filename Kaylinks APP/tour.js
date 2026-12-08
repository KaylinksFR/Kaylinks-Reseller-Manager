// V7 — tutoriel de première visite. Affichage seul : aucune donnée n'est créée ni modifiée.
const TOUR_KEY='kaylinks-tour-done';
const TOUR=[
{page:'Accueil',nav:null,title:'Bienvenue sur Kaylinks 👋',text:'Ton assistant de revente : stock, achats, ventes, marges et trésorerie, réunis au même endroit. On fait le tour en une minute ?'},
{page:'Accueil',nav:'Accueil',title:'Ton tableau de bord',text:'Chaque jour, ta check-list t’indique les arrivages, les colis à envoyer et les anomalies, avec un bouton direct pour corriger. Plus bas : bénéfice, objectifs et graphiques.'},
{page:'Stock',nav:'Stock',title:'Ton stock',text:'Ajoute chaque article que tu revends avec son coût et ton prix cible. Kaylinks te prévient quand un article arrive en rupture.'},
{page:'Achats',nav:'Achats',title:'Tes achats',text:'Note chaque commande payée : friperie, lot, vide-grenier… Tu sais ainsi exactement ce que tu as investi.'},
{page:'Ventes',nav:'Ventes',title:'Tes ventes',text:'Choisis le produit, la plateforme et le prix. Le stock baisse tout seul et ta marge est calculée automatiquement.'},
{page:'Suivi',nav:'Suivi',title:'Le suivi',text:'Tes ventes passent par trois étapes : à livrer, à encaisser, encaissée. Tes achats : à réceptionner, puis reçus. Confirme chaque étape ici.'},
{page:'Plus',nav:'Plus',target:'.tour-replay',title:'Et encore plus',text:'Notifications, finances, simulateur avant achat, paramètres et sauvegarde. Tu peux revoir ce tutoriel ici à tout moment, ou depuis l’aide de chaque onglet.'},
{page:'Accueil',nav:null,last:true,title:'À toi de jouer ! 🚀',text:'Commence par ajouter ton premier produit. Pense à exporter une sauvegarde de temps en temps : tes données restent dans ce navigateur.'}];
let tourStep=-1,tourChecked=false;

Object.assign(T.en,{
'Bienvenue sur Kaylinks 👋':'Welcome to Kaylinks 👋','Ton assistant de revente : stock, achats, ventes, marges et trésorerie, réunis au même endroit. On fait le tour en une minute ?':'Your reselling assistant: stock, purchases, sales, margins and cash, all in one place. Shall we take a one-minute tour?',
'Ton tableau de bord':'Your dashboard','Chaque jour, ta check-list t’indique les arrivages, les colis à envoyer et les anomalies, avec un bouton direct pour corriger. Plus bas : bénéfice, objectifs et graphiques.':'Every day, your checklist shows incoming deliveries, parcels to ship and issues, with a direct button to fix them. Further down: profit, goals and charts.',
'Ton stock':'Your stock','Ajoute chaque article que tu revends avec son coût et ton prix cible. Kaylinks te prévient quand un article arrive en rupture.':'Add every item you resell with its cost and target price. Kaylinks warns you when an item runs low.',
'Tes achats':'Your purchases','Note chaque commande payée : friperie, lot, vide-grenier… Tu sais ainsi exactement ce que tu as investi.':'Record every paid order: thrift finds, bundles, flea markets… so you know exactly what you invested.',
'Tes ventes':'Your sales','Choisis le produit, la plateforme et le prix. Le stock baisse tout seul et ta marge est calculée automatiquement.':'Pick the product, platform and price. Stock goes down by itself and your margin is calculated automatically.',
'Le suivi':'Tracking','Tes ventes passent par trois étapes : à livrer, à encaisser, encaissée. Tes achats : à réceptionner, puis reçus. Confirme chaque étape ici.':'Your sales go through three steps: to ship, to collect, collected. Your purchases: to receive, then received. Confirm each step here.',
'Et encore plus':'And much more','Notifications, finances, simulateur avant achat, paramètres et sauvegarde. Tu peux revoir ce tutoriel ici à tout moment, ou depuis l’aide de chaque onglet.':'Notifications, finances, a pre-purchase simulator, settings and backup. You can replay this tutorial here anytime.',
'À toi de jouer ! 🚀':'Your turn! 🚀','Commence par ajouter ton premier produit. Pense à exporter une sauvegarde de temps en temps : tes données restent dans ce navigateur.':'Start by adding your first product. Remember to export a backup now and then: your data stays in this browser.',
'Suivant':'Next','Passer':'Skip','Ajouter mon premier produit':'Add my first product','Terminer':'Finish','Visite guidée de l’app':'Guided tour of the app'});

function startTour(){tourStep=0;suiviTab='ventes';document.body.classList.add('touring');showStep()}
function endTour(next){
  tourStep=-1;try{localStorage.setItem(TOUR_KEY,'1')}catch{}
  document.body.classList.remove('touring');document.getElementById('tour')?.remove();
  document.querySelectorAll('.tour-target').forEach(e=>e.classList.remove('tour-target'));
  trail=[];if(next==='add')quickAdd('Stock');else{page='';go('Accueil')}
}
function nextStep(){if(tourStep>=TOUR.length-1)return endTour();tourStep++;showStep()}
function showStep(){
  const s=TOUR[tourStep];
  if(page!==s.page){if(s.page!=='Suivi')trail=[];go(s.page)}else render();
}
function drawTour(){
  if(tourStep<0)return;
  const s=TOUR[tourStep];let box=document.getElementById('tour');
  if(!box){box=document.createElement('div');box.id='tour';document.body.appendChild(box)}
  box.innerHTML=`<div class="tour-backdrop"></div><div class="tour-card" role="dialog" aria-modal="true" aria-labelledby="tour-title">
    <div class="tour-dots">${TOUR.map((_,i)=>`<i class="${i===tourStep?'on':i<tourStep?'done':''}"></i>`).join('')}<span>${tourStep+1} / ${TOUR.length}</span></div>
    <h2 id="tour-title">${esc(s.title)}</h2><p>${esc(s.text)}</p>
    <div class="tour-actions">${s.last?`<button class="secondary" onclick="endTour()">Terminer</button><button onclick="endTour('add')">Ajouter mon premier produit</button>`:`<button class="secondary" onclick="endTour()">Passer</button><button onclick="nextStep()">Suivant</button>`}</div></div>`;
  box.classList.toggle('top',!!s.target);
  translateDom(box);
  document.querySelectorAll('.tour-target').forEach(e=>e.classList.remove('tour-target'));
  if(s.nav){const i=NAV.indexOf(s.nav);document.querySelectorAll('nav button')[i]?.classList.add('tour-target')}
  if(s.target){const t=document.querySelector(s.target);if(t){t.classList.add('tour-target');setTimeout(()=>t.scrollIntoView({block:'center',behavior:'smooth'}),60)}}
  box.querySelector('.tour-actions button:last-child')?.focus({preventScroll:true});
}
document.addEventListener('keydown',e=>{if(tourStep>=0&&e.key==='Escape')endTour()});

const i18nRender=render;
render=function(){
  i18nRender();
  if(page==='Plus'){
    const tiles=$('main').querySelector('.tiles');
    if(tiles){tiles.insertAdjacentHTML('beforeend',`<button class="tour-replay" onclick="startTour()"><span class="tile-icon">${visualIcon('tour')}</span><b>Voir le tutoriel</b><small>Visite guidée de l’app</small></button>`);translateDom(tiles.lastElementChild)}
  }
  if(tourStep>=0)drawTour();
  if(!tourChecked){tourChecked=true;let done=false;try{done=localStorage.getItem(TOUR_KEY)==='1'}catch{}if(!done)setTimeout(startTour,350)}
};
shapes.tour='<circle cx="12" cy="12" r="9"/><path d="m10 8.5 5 3.5-5 3.5z"/>';
