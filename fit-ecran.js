// Écran sans défilement : chaque page tient sur un écran d'iPhone.
// 1) Mise en page plus compacte (CSS). 2) Les rubriques qui dépassent sont repliées
// en lignes « titre › » (une seule ouverte à la fois). 3) Les longues listes sont
// découpées en pages ‹ 1/4 ›. Aucune fonction n'est supprimée : tout reste à un toucher.
(function init(){
  if(document.readyState==='loading'){document.addEventListener('DOMContentLoaded',init,{once:true});return;}
  if(window.fitEcran)return;
  const css=`
  header .pill{display:none}
  header h1{font-size:22px!important;margin:0!important}
  header{padding-top:max(8px,env(safe-area-inset-top))!important;padding-bottom:6px!important}
  footer{display:none!important}
  #app{padding-top:6px!important}
  #app h2{margin:4px 0 8px!important}
  #app .panel{padding:12px 14px!important;margin:8px 0!important}
  #app .menu-list>button{padding:11px 14px!important}
  #app .v64stack{gap:10px!important}
  details.fit80{background:var(--v33card,var(--panel));border-radius:12px;margin:6px 0;border:0}
  details.fit80>summary{list-style:none;display:flex;align-items:center;gap:8px;padding:10px 14px;font-weight:600;font-size:15px;cursor:pointer;min-height:22px}
  details.fit80>summary::-webkit-details-marker{display:none}
  details.fit80>summary span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  details.fit80>summary small{color:var(--v33sub,var(--muted));font-weight:500;font-size:13px}
  details.fit80>summary::after{content:'›';font-size:22px;line-height:1;color:var(--v33sub,var(--muted));transition:transform .15s}
  details.fit80[open]>summary::after{transform:rotate(90deg)}
  details.fit80>.fit80body{padding:0 10px 10px}
  details.fit80>.fit80body>h3:first-child,details.fit80>.fit80body>h4:first-child,details.fit80>.fit80body>*>h3:first-child,details.fit80>.fit80body>*>h4:first-child,details.fit80s>.fit80body>*>strong:first-child{display:none}
  .fit80pager{display:flex;align-items:center;justify-content:center;gap:14px;margin:6px 0;font-size:14px;color:var(--v33sub,var(--muted))}
  .fit80pager button{width:auto!important;min-width:44px;min-height:36px;margin:0!important;padding:4px 12px!important;border-radius:10px}
  .fit80hide{display:none!important}
  #org49 .tiles49{grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:6px!important;margin:8px 0!important}
  #org49 .tiles49 .panel{padding:8px!important;font-size:12px}#org49 .tiles49 strong{font-size:17px!important}
  #org49 small.fit80clamp{-webkit-line-clamp:1}#org49 details.panel{margin:6px 0!important;padding:10px 14px!important}
  #app .v64stack>.r77hero{padding:8px 12px}
  #app [data-fit80row] .answer-box{padding:6px 10px!important;margin:4px 0!important}
  #app [data-fit80row] .answer-box p{margin:2px 0!important}
  #app [data-fit80row] details.correction{margin:4px 0!important}
  #app [data-fit80row] details.correction>summary{padding:6px 0!important}
  #app.fit80dense p,#app.fit80dense small,#app.fit80dense li{font-size:13px!important;line-height:1.3!important;margin-top:3px!important;margin-bottom:3px!important}
  #app.fit80dense .panel,#app.fit80dense .answer-box{padding:8px 10px!important;margin:6px 0!important}
  #app.fit80dense h3{margin:4px 0!important;font-size:16px!important}
  #app.fit80dense button{min-height:36px}
  #app.fit80dense details.fit80>summary{padding:8px 14px}#app.fit80dense details,#app.fit80dense details.fit80{margin:4px 0!important}#app.fit80dense h2{margin:2px 0 6px!important}
  #app .ia70tile{padding:10px!important;min-height:0!important;height:auto!important;aspect-ratio:auto!important}#app .ia70tile small{font-size:12px}
  #app .ia70card{padding:10px 14px!important}#app .ia70card:has(>button){display:flex;flex-wrap:wrap;gap:6px}#app .ia70card>button{min-height:36px!important;margin:0!important;padding:6px 10px!important;width:auto!important;flex:1 1 auto;font-size:13px}
  #org49 .tiles49 .panel{line-height:1.2;padding:6px 8px!important}#org49>.a29top button,#org49 select{min-height:34px!important;padding:6px!important}#org49 select{margin:4px 0!important}#org49 .tiles49 .panel small{font-size:11px!important}#org49 .tiles49 strong{margin-top:2px!important}
  #app .hk66bar{margin:0!important;padding:0!important;min-height:0!important;display:flex;align-items:center;justify-content:space-between}
  #app .hk66bar button{padding:2px 10px!important;min-height:30px!important;margin:0!important}
  header #bell57,header #bell46{padding:6px!important}
  #app [hidden]{display:none!important}
  #app .tabs82{margin:4px 0 8px}
  #app .journal66last{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 12px!important;margin:4px 0!important}
  #app .journal66last strong{font-size:15px}
  #app .journal66filters{gap:8px!important;margin:4px 0!important}#app .journal66filters select{min-height:36px!important;padding:4px 8px!important}
  #app .journal66row{padding:5px 0!important}#app #journal66items h3{margin:8px 0 2px!important;font-size:15px!important}
  #app.fit80dense .v43home .v33greeting h2{font-size:22px!important}
  #app.fit80dense .v43home .v33greeting{display:flex;align-items:baseline;gap:8px;flex-direction:row-reverse;justify-content:flex-end}
  #app.fit80dense .v43ia .v43bar{display:none}#app.fit80dense .v43home .v43ia .v33row{padding:6px 12px!important}
  #app.fit80dense .v43counts button{padding:5px 8px!important}#app.fit80dense .v43counts button small{font-size:10px}
  #app.fit80dense .day76 .row51{min-height:34px!important;padding:3px 0!important}#app.fit80dense .day76 .row76{padding:3px 0!important}
  #app.fit80dense .ask76 small{display:none}#app.fit80dense .ask76 button{min-height:30px!important;padding:4px!important;margin:2px 0!important}#app.fit80dense .ask76 input,#app.fit80dense .ask76 textarea{min-height:30px!important;height:30px;margin:2px 0!important}#app.fit80dense .v43home{gap:6px!important}#app.fit80dense .home66shortcuts .v33tile{padding:5px 8px!important}#app.fit80dense .home66shortcuts .v33icon{width:22px!important;height:22px!important}#app.fit80dense .v43ia small{display:none!important}#app.fit80dense .hours77{min-height:26px!important;padding:2px 8px!important}
  #app.fit80dense .fit80pager{margin:2px 0}#app.fit80dense .fit80pager button{min-height:30px}
  #app.fit80dense .fit80clamp{-webkit-line-clamp:1!important}
  #app.fit80dense textarea{min-height:34px!important;height:34px}#app.fit80dense input,#app.fit80dense select{min-height:34px!important;padding-top:4px!important;padding-bottom:4px!important}
  #app.fit80dense label{margin-top:2px!important;margin-bottom:0!important;font-size:13px}
  #app.fit80dense .ia70tile{gap:2px!important;padding:8px!important}#app.fit80dense .ia70stats{font-size:12px}#app.fit80dense .ia70card{padding:8px 12px!important}
  #app.fit80dense #org49 .tiles49 .panel{padding:4px 6px!important}#app.fit80dense #org49 .tiles49{margin:4px 0!important}
  #app.fit80dense .a29top button{min-height:34px!important;padding:4px 8px!important}
  /* Accueil */
  #app .ask76{padding:8px 12px!important;margin:4px 0!important}#app .ask76>span{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
  #app .day76 .fit80pager{margin:2px 0}
  #app .home66{gap:6px!important}#app .home66quote{margin:0!important}#app .day76 .head51{padding:2px 0!important}#app .day76 h3{margin:4px 0!important}#app .v43home .v33greeting h2{font-size:25px!important;line-height:1.15}
  #app .v43home{gap:8px!important}
  #app .v43home .v33greeting small{font-size:12px}
  #app .v43home .v43ia .v33row{padding:8px 12px!important;min-height:0}
  #app .v43home .v43ia small{display:-webkit-box;-webkit-line-clamp:1;-webkit-box-orient:vertical;overflow:hidden}
  #app .v43counts button{display:grid!important;grid-template-columns:auto 1fr;grid-template-rows:auto auto;column-gap:8px;align-items:center;padding:8px 10px!important;min-height:0!important}
  #app .v43counts button .v33icon{grid-row:1/3;width:28px;height:28px}
  #app .v43counts button strong{font-size:20px!important;line-height:1;text-align:left}
  #app .v43counts button small{font-size:11px;text-align:left;margin:0}
  #app .day76 .row51,#app .day76 .row76{min-height:0!important;padding:5px 0!important}
  #app .v43counts button{height:auto!important;max-height:60px}
  #app .home66shortcuts{gap:8px!important}
  #app .home66shortcuts .v33tile{display:flex!important;flex-direction:row!important;align-items:center;gap:6px;padding:8px!important;min-height:0!important;font-size:13px}
  #app .home66shortcuts .v33tile .v33icon{width:26px;height:26px;margin:0!important}
  #app .home66shortcuts .v33tile strong{font-size:13px!important;margin:0!important;white-space:nowrap;align-self:center}
  #app .hours77{padding:4px 8px!important;font-size:12px}
  #app textarea{min-height:40px!important;height:40px}#app label{margin-top:4px!important}#app textarea:focus{height:140px}
  #app p.fit80clamp{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;cursor:pointer}
  #app .home66quote p{display:-webkit-box;-webkit-line-clamp:1;-webkit-box-orient:vertical;overflow:hidden;margin:0}
  #app .v33greeting h2{font-size:28px!important;margin:0!important}`;
  const style=document.createElement('style');style.id='fit80css';style.textContent=css;document.head.appendChild(style);

  const app=()=>document.getElementById('app');
  const navH=()=>0;
  const overflow=()=>document.documentElement.scrollHeight-(innerHeight-navH())-0;
  const isHeading=el=>/^H[2-4]$/.test(el.tagName);
  const label=h=>{const c=h.cloneNode(true);c.querySelectorAll('small,svg,button').forEach(x=>x.remove());return c.textContent.trim().replace(/\s+/g,' ').slice(0,60);};
  const count=h=>{const s=h.querySelector('small');return s?s.textContent.trim():'';};

  // Groupes « titre + contenu » : un titre h3/h4 et ses frères qui suivent jusqu'au prochain titre.
  function groups(root){
    const out=[];
    root.querySelectorAll('h2,h3,h4').forEach(h=>{
      if(h.tagName==='H2'&&h.getBoundingClientRect().top+scrollY<innerHeight*.28)return;
      if(h.closest('summary,button,dialog,details.fit80,.fit80keep,[data-fit80row],[data-fit80pg]'))return;
      if(!label(h))return;
      const parent=h.parentElement;if(!parent||parent===document.body)return;
      const card=h.parentElement.closest('.compact-home,.panel,section.v33list,section');
      if(card&&root.contains(card)&&card!==root&&card.querySelector('h2,h3,h4')===h&&!card.matches('.r77status,.r77module,.v33wrap,.v64stack,.home66,.r77views,.day76')&&!card.closest('details.fit80')){out.push({h,nodes:[card],card:true});return;}
      const nodes=[h];let n=h.nextElementSibling;
      while(n&&!isHeading(n)){nodes.push(n);n=n.nextElementSibling;}
      // Titre seul en tête d'une carte : on replie toute la carte.
      const top=parent.parentElement===root||(parent.parentElement?.parentElement===root&&root.children.length<=2);
      if(parent!==root&&parent.firstElementChild===h&&(top||(!n&&parent.children.length===nodes.length))&&parent.parentElement&&!parent.matches('.r77status,.r77module,.v33wrap,.v64stack,.home66,.r77views'))
        out.push({h,nodes:[parent],card:true});
      else if(nodes.length>1)out.push({h,nodes});
    });
    return out;
  }
  function fold(g){
    const first=g.nodes[0],d=document.createElement('details');d.className='fit80';
    const s=document.createElement('summary');s.innerHTML='<span></span><small></small>';
    s.firstChild.textContent=label(g.h);s.lastChild.textContent=count(g.h);
    const body=document.createElement('div');body.className='fit80body';
    first.before(d);d.append(s,body);g.nodes.forEach(x=>body.appendChild(x));
    d.addEventListener('toggle',()=>{if(d.open){app().querySelectorAll('details.fit80[open]').forEach(o=>{if(o!==d&&!o.contains(d))o.open=false});paginate(body);for(const pg of pagers)while(overflow()>1&&pg.shrink());requestAnimationFrame(()=>d.scrollIntoView({block:'nearest'}));}});
  }
  // Listes longues : pages dont la taille s'adapte à la hauteur de l'écran.
  // Listes connues : Ma journée (créneaux à renseigner + créneaux du jour), Journal d'activité
  // (lignes groupées par jour, le titre du jour reste affiché sur chaque page), Suivi du jour.
  const known=[{sel:'.day76',rows:'.ask76,.row76',min:3,per:3},{sel:'#journal66items',rows:'.journal66row',heads:'h3',min:5},{sel:'.suivi76',rows:'.row76',min:4}];
  let pagers=[];
  function pager(list,rows,heads,root,per0){
    let per=per0||6,page=0;if(list!==root)list.dataset.fit80pg='1';rows.forEach(r=>r.dataset.fit80row='1');heads.forEach(h=>h.classList.add('fit80keep'));
    const pg=document.createElement('div');pg.className='fit80pager';
    pg.innerHTML='<button type="button" aria-label="Page précédente">‹</button><span></span><button type="button" aria-label="Page suivante">›</button>';
    const show=()=>{const pages=Math.ceil(rows.length/per);page=Math.max(0,Math.min(page,pages-1));rows.forEach((r,i)=>r.classList.toggle('fit80hide',Math.floor(i/per)!==page));
      // Un titre de jour reste visible si au moins une de ses lignes l'est.
      heads.forEach(h=>{let n=h.nextElementSibling,vis=false;while(n&&!heads.includes(n)){if(rows.includes(n)&&!n.classList.contains('fit80hide')){vis=true;break}n=n.nextElementSibling}h.classList.toggle('fit80hide',!vis)});
      pg.children[1].textContent=(page+1)+' / '+pages+' · '+rows.length+' éléments';pg.children[0].disabled=!page;pg.children[2].disabled=page===pages-1;pg.hidden=pages<2;};
    pg.children[0].onclick=()=>{page--;show();scrollTo(0,0)};pg.children[2].onclick=()=>{page++;show();scrollTo(0,0)};
    const last=[...list.children].filter(k=>!k.classList.contains('fit80pager')).at(-1);
    (list===root?rows.at(-1):list.tagName==='TBODY'?list.closest('table'):rows.at(-1)===last?list:rows.at(-1)).after(pg);show();
    const cols=Math.max(1,Math.round(list.getBoundingClientRect().width/Math.max(1,rows[0].getBoundingClientRect().width))||1);
    pagers.push({grow(){const step=cols>1?cols:1;if(per>=rows.length)return false;per+=step;show();if(overflow()>1){per-=step;show();return false}return true},shrink(){const step=cols>1?cols:1;if(per-step<1)return false;const before=overflow();per-=step;show();if(overflow()>=before){per+=step;show();return false;}return true;},el:list});
    if(cols>1){per=cols*3;show();}
  }
  function paginate(root){
    for(const k of known)for(const list of root.querySelectorAll(k.sel)){
      const rows=[...list.children].filter(c=>c.matches(k.rows)),heads=k.heads?[...list.children].filter(c=>c.matches(k.heads)):[];
      // Liste redessinée (filtre changé) : on retire l'ancienne barre de pages et on recommence.
      if(list.dataset.fit80pg&&(rows.some(r=>r.dataset.fit80row)||!rows.length))continue;
      if(list.dataset.fit80pg){pagers=pagers.filter(p=>p.el!==list);const old=list.nextElementSibling?.classList.contains('fit80pager')?list.nextElementSibling:list.querySelector(':scope>.fit80pager');old?.remove();delete list.dataset.fit80pg;}
      if(rows.length>=k.min)pager(list,rows,heads,root,k.per);else list.dataset.fit80pg='1';
    }
    [root,...root.querySelectorAll('ul,ol,section,div,tbody')].forEach(list=>{
      const kids=[...list.children].filter(k=>!k.classList.contains('fit80pager'));
      if(list.dataset.fit80pg||kids.some(k=>k.dataset.fit80row)||list.parentElement?.closest('[data-fit80pg]'))return;
      if(kids.length<8)return;
      const sig=k=>k.tagName+'.'+k.className+'>'+(k.firstElementChild?.tagName||'');const counts={};kids.forEach(k=>counts[sig(k)]=(counts[sig(k)]||0)+1);
      const main=Object.keys(counts).sort((a,b)=>counts[b]-counts[a])[0];
      const rows=kids.filter(k=>sig(k)===main);if(rows.length<8||rows.length<kids.length*.7)return;
      pager(list,rows,[],root);
    });
  }
  let busy=false,timer=0;
  function run(){
    const root=app();if(!root||busy||['agenda'].includes(typeof currentView!=='undefined'?currentView:'')||document.body.classList.contains('quiz-mode'))return;
    busy=true;
    try{
      root.classList.remove('fit80dense');
      for(const k of known)for(const list of root.querySelectorAll(k.sel)){if(list.dataset.fit80pg&&![...list.children].some(c=>c.dataset.fit80row)){pagers=pagers.filter(p=>p.el!==list);(list.nextElementSibling?.classList.contains('fit80pager')?list.nextElementSibling:list.querySelector(':scope>.fit80pager'))?.remove();delete list.dataset.fit80pg;}}
      // Marge du bas = place exacte occupée par la barre d'onglets (ni plus, ni moins).
      const nav=document.getElementById('nav'),nr=nav?.getBoundingClientRect();
      if(nr&&nr.height&&nr.bottom>=innerHeight-40&&nr.top>innerHeight/2)document.body.style.setProperty('padding-bottom',Math.ceil(innerHeight-nr.top+6)+'px','important');
      if(overflow()>1){
        root.querySelectorAll('p,small').forEach(p=>{if(p.closest('details,button,summary,.answer-box')||p.parentElement.closest('.fit80clamp')||p.querySelector('p,small')||p.textContent.length<(p.tagName==='SMALL'?90:140))return;p.classList.add('fit80clamp');p.title='Toucher pour lire la suite';p.addEventListener('click',()=>p.classList.toggle('fit80clamp'),{once:false});});
        // Les détails natifs ouverts d'office sont refermés (un toucher pour les rouvrir).
        root.querySelectorAll('details[open]:not(.fit80)').forEach(d=>{if(overflow()>1)d.open=false;});
        pagers=pagers.filter(p=>p.el.isConnected);paginate(root);
        for(const pg of pagers)while(overflow()>1&&pg.shrink());
        for(const pass of [0,1,2]){
          const gs=groups(root).reverse();
          for(const g of gs){
            if(overflow()<=1)break;
            if(!g.nodes[0].isConnected||g.nodes[0].parentElement.closest('details.fit80'))continue;
            // 1er passage : ne pas replier le haut de l'écran. 2e passage : tout sauf la première rubrique.
            if(pass===0&&g.h.getBoundingClientRect().top+scrollY<innerHeight*.28)continue;
            if(pass===1&&g===gs.at(-1))continue;
            if(g.nodes.some(x=>x.parentElement.closest('details.fit80')))continue;
            fold(g);
          }
        }
        if(overflow()>1){
          // Dernier recours : blocs dont le titre est un texte en gras en tête (ex. « Retrouver dans le cours »).
          const blocks=[...root.querySelectorAll('section,div.panel,.answer-box')].filter(b=>!b.closest('details.fit80,[data-fit80pg]')&&!b.classList.contains('fit80hide')&&b.offsetHeight>80&&/^(STRONG|B)$/.test(b.firstElementChild?.tagName||'')&&b.children.length>1&&!b.querySelector('h2,h3,h4,input,select,textarea')&&b.getBoundingClientRect().top>innerHeight*.35).reverse();
          for(const b of blocks){if(overflow()<=1)break;fold({h:b.firstElementChild,nodes:[b],card:true});b.parentElement.parentElement.classList.add('fit80s');}
        }
        if(overflow()>1){root.classList.add('fit80dense');for(const pg of pagers)while(overflow()>1&&pg.shrink());}
      }
      // S'il reste de la place (onglet changé, rubrique fermée), les pages reprennent plus de lignes.
      pagers=pagers.filter(p=>p.el.isConnected);for(const pg of pagers)while(overflow()<=1&&pg.grow());
    }finally{busy=false;}
  }
  const schedule=()=>{if(busy)return;clearTimeout(timer);timer=setTimeout(run,60);};
  new MutationObserver(m=>{if(m.some(r=>[...r.addedNodes].some(n=>n.nodeType===1&&!n.matches?.('details.fit80,.fit80pager'))))schedule();}).observe(document.body,{childList:true,subtree:true});
  addEventListener('resize',schedule);
  window.fitEcran={run,overflow};
  schedule();
})();
