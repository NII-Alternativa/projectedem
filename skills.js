(()=>{
const dlg=document.createElement('dialog');dlg.id='ed';dlg.setAttribute('aria-labelledby','edTitle');document.body.append(dlg);
const groups=['Combat','Gather','Craft','Research'],tones=['#ff9e94','#a6eb9f','#ffb74d','#81d4fa'];
const t=(ru,en)=>document.documentElement.lang==='en'?en:ru;
const title=()=>t('Навыки и исследования','Skills and research');
const labels=()=>[t('Боевые навыки','Combat skills'),t('Добыча','Gathering'),t('Ремесло','Crafting'),t('Исследования','Research')];
let group=-1,branch='',progress={};
function back(){if(branch)branch='';else group=-1;render()}
function render(){
let sec=groups[group],res=group===3,hub=group<0;
let items=Array.from(document.querySelectorAll('.skillBadge img')).filter(i=>i.getAttribute('src').startsWith(sec+'_'));
let caption=hub?title():branch?items.find(i=>i.getAttribute('src')===branch+'.png').alt:labels()[group];
dlg.style.setProperty('--tone',tones[group]||'#efca94');
dlg.innerHTML='<div class="bar">'+(hub?'':'<button id="edBack">← '+t('Назад','Back')+'</button>')+'<b id="edTitle" tabindex="-1">'+caption+'</b><button id="edClose">'+t('Закрыть','Close')+' ×</button></div><div class="stage"></div><div class="hint"></div>';
dlg.querySelector('#edClose').onclick=()=>dlg.close();
if(!hub)dlg.querySelector('#edBack').onclick=back;
const stage=dlg.querySelector('.stage'),hint=dlg.querySelector('.hint');
if(!branch){
let count=hub?4:12,lines='',buttons='';
function node(id,name,x,y,color,center=false){return '<button class="node '+(center?'center':'')+'" style="--x:'+x+'%;--y:'+y+'%;--tone:'+color+'" data-id="'+id+'"><img alt="" src="'+id+'.png"><span>'+name+'</span></button>'}
for(let i=0;i<count;i++){
let a=i*2*Math.PI/count,x=50+50*Math.sin(a),y=50-50*Math.cos(a),c=tones[hub?i:group];
lines+='<line x1="50" y1="50" x2="'+x+'" y2="'+y+'" stroke="'+c+'" opacity=".48" stroke-width=".34"/>';
buttons+=node(hub?groups[i]:items[i].getAttribute('src').slice(0,-4),hub?labels()[i]:items[i].alt,x,y,c)
}
if(!hub)buttons+=node(sec,t('К разделам','All sections'),50,50,tones[group],true);
stage.innerHTML='<div class="map '+(hub?'hub':'')+'"><div class="orbit"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">'+lines+'</svg>'+(hub||!matchMedia('(max-width:760px)').matches?buttons:'')+'</div></div>';
if(!hub&&matchMedia('(max-width:760px)').matches)stage.querySelector('.map').insertAdjacentHTML('beforeend',buttons);
stage.querySelectorAll('button').forEach(b=>b.onclick=()=>{if(hub)group=groups.indexOf(b.dataset.id);else if(b.dataset.id===sec)return back();else branch=b.dataset.id;render()});
hint.textContent=hub?t('Выберите раздел · J или Esc — закрыть','Choose a section · J or Esc to close'):t('Выберите ветвь · Значок раздела возвращает к меню','Choose a branch · Select the section icon to return')
}else{
const rows=edemBranches[branch],n=progress[branch]||0;
let html='<div class="list">'+(res?t('Демонстрация цепочки открытий','Discovery chain demo'):t('Примеры прогресса навыка','Sample skill progress'));
if(!rows.length)html+='<div class="row">'+t('В макете пока нет образцов для этой ветви.','No examples are available for this branch yet.')+'</div>';
rows.forEach(([ru,en,cost,file],i)=>{
let marks=progress[branch+i]??(2-i);
html+='<div class="row"><img alt="" src="'+(file||branch)+'.png"><div><b>'+t(ru,en)+'</b>';
if(res)html+='<em>'+(cost?t('Ресурсы','Resources'):t('Очки исследований','Research points'))+'</em></div>'+(i===n?'<button data-step>'+t('Открыть','Unlock')+'</button>':'<strong>'+(i<n?t('✓ Изучено','✓ Discovered'):t('Закрыто','Locked'))+'</strong>');
else html+='<div class="meter">'+Array.from({length:5},(_,k)=>'<i class="'+(k<marks?'lit':'')+'"></i>').join('')+'</div><em>'+marks+' / 5</em></div><button data-row="'+i+'">'+(marks===5?t('Сбросить','Reset'):t('+ Деление','+ Mark'))+'</button>';
html+='</div>'});
if(res&&n)html+='<button data-reset>'+t('Сбросить цепочку','Reset chain')+'</button>';
let offset=stage.scrollTop;stage.innerHTML=html+'</div>';
stage.querySelectorAll('button').forEach(b=>b.onclick=()=>{offset=stage.scrollTop;if(b.hasAttribute('data-step'))progress[branch]=n+1;else if(b.hasAttribute('data-reset')){progress[branch]=0;offset=0}else{let i=+b.dataset.row;progress[branch+i]=((progress[branch+i]??(2-i))+1)%6}render();let box=dlg.querySelector('.stage');box.scrollTop=offset;let next=box.querySelector(res?'[data-step],[data-reset]':'[data-row="'+b.dataset.row+'"]');next?.focus({preventScroll:true});next?.scrollIntoView({block:'nearest'})});
hint.textContent=t('Демо на сайте · Изменения не влияют на игру и сбрасываются при закрытии','Website demo · Changes do not affect the game and reset on close')
}
dlg.querySelector('#edTitle').focus({preventScroll:true})
}
function open(g){group=g;branch='';progress={};render();dlg.showModal()}
document.getElementById('openSkills').onclick=()=>open(-1);
document.getElementById('openResearch').onclick=()=>open(3);
document.addEventListener('keydown',e=>{if(!document.querySelector('#bench[open]')&&e.code==='KeyJ'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();if(dlg.open)dlg.close();else open(-1)}});
matchMedia('(max-width:760px)').addEventListener('change',()=>{if(dlg.open&&!branch)render()})

dlg.snapshot=()=>({group,branch,progress,y:dlg.querySelector('.stage').scrollTop});
dlg.resume=s=>{
 if(!s)return;
 group=s.group;branch=s.branch;progress=s.progress;
 try{render()}catch{branch='';render()}
 dlg.showModal();dlg.querySelector('.stage').scrollTop=s.y;
};

})();

