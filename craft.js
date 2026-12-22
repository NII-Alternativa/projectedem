(()=>{
const {rows,ru,en,icons,cats}=craftCatalog;
const places={Hand:['Вручную','By hand'],Kiln:['Печь для обжига','Kiln'],BoatAssembly:['Сборка судов','Boat assembly'],BoatParts:['Детали судов','Boat parts'],AmmoBench:['Патронный верстак','Ammo bench'],Lab:['Лаборатория','Laboratory'],Furnace:['Плавильная печь','Smelting furnace'],Forge:['Кузница','Forge'],VehicleParts:['Детали транспорта','Vehicle parts'],Campfire:['Костёр','Campfire'],EngineeringBay:['Инженерный отсек','Engineering bay'],Tanning:['Выделка кож','Tannery'],Chemistry:['Химическая лаборатория','Chemistry lab'],Loom:['Ткацкий станок','Loom'],Workbench:['Верстак','Workbench'],MachineTools:['Станки','Machine tools']};
const dlg=document.createElement('dialog');dlg.id='bench';document.body.append(dlg);
const $=s=>dlg.querySelector(s),t=(a,b)=>document.documentElement.lang==='en'?b:a,name=k=>t(ru[k],en[k]),cat=k=>t(k,cats[k]),place=k=>t(...places[k]);
const ids=[...new Set(rows.map(r=>r[7]))],badges=()=>Array.from(document.querySelectorAll('.skillBadge img')).filter(i=>ids.includes(i.getAttribute('src').split('_')[1].split('.')[0]));
const img=k=>'<img loading="lazy" alt="" src="'+(icons[k]||'items/Type_'+(/^Ingot|^Metal/.test(k)?'Smelting':/^Cut/.test(k)?'Optics':/^Vehicle/.test(k)?'Assembly':/Kit|Tool/.test(k)?'Tools':'Processing')+'.png')+'">';
const button=(act,txt)=>'<button data-cmd="'+act+'">'+txt+'</button>';
const item=(k,txt,act,end='')=>{let tag=act?'button':'div';return '<'+tag+' class="item" '+(act?'data-cmd="'+act+'"':'')+'>'+img(k)+'<span>'+name(k)+'<em>'+txt+'</em></span>'+end+'</'+tag+'>'};
let done=0,queue=[],selected=-1,qty=1,info={},timer;
function open(){
 if(document.querySelector('dialog[open]'))return;
 info=Object.fromEntries(badges().map(i=>[i.getAttribute('src').split('_')[1].split('.')[0],[i.alt,i.getAttribute('src')]]));
 dlg.setAttribute('aria-label',t('Крафт','Crafting'));
 dlg.innerHTML='<div class="cb"><b>'+t('Крафт','Crafting')+'</b>'+button('home',t('Ремёсла','Skills'))+button('all',t('Все рецепты','All recipes')+' · '+rows.length)+button('close',t('Закрыть','Close')+' ×')+'</div><div class="body"><div class="book"></div><div class="detail"></div><div class="cart"></div></div><div class="note">'+t('Демонстрация · Материалы считаются доступными. Очередь очищается при закрытии. C или Esc — закрыть.','Demo · Materials are assumed available. Closing clears the queue. Press C or Esc to close.')+'</div>';
 home();cart();dlg.showModal();timer=setInterval(()=>{if(queue.length&&queue[0].end<=Date.now()){done+=rows[queue[0].i][2]*queue[0].q;queue.shift();start();cart()}else if($('.clock'))$('.clock').textContent=remaining()},500)
}
function home(){
 $('.body').classList.add('start');$('.body').scrollTop=0;$('.book').innerHTML='';
 let lines='',nodes='',keys=Object.keys(info);
 keys.forEach((k,i)=>{let a=2*Math.PI*i/keys.length,x=50+50*Math.sin(a),y=50-50*Math.cos(a);
 lines+='<line x1="50" y1="50" x2="'+x+'" y2="'+y+'" stroke="#b88c57" opacity=".55" stroke-width=".28"/>';
 nodes+='<button data-cmd="ray:'+k+'" style="left:'+x+'%;top:'+y+'%"><img alt="" style="border-color:'+(info[k][1].startsWith('Gather')?'#a6eb9f':'#ffbf76')+'" src="'+info[k][1]+'">'+info[k][0]+' · '+rows.filter(r=>r[7]===k).length+'</button>'});
 $('.detail').innerHTML='<div class="home"><div class="ring"><svg viewBox="0 0 100 100" preserveAspectRatio="none">'+lines+'</svg>'+nodes+'<button data-cmd="all" style="left:50%;top:50%"><img loading="lazy" alt="" src="Craft.png">'+t('Все рецепты','All recipes')+'</button></div></div>'
}
const option=(k,v)=>'<option value="'+k+'">'+v+'</option>';
function book(ray='',output=''){
 $('.body').classList.remove('start');$('.body').scrollTop=0;
 $('.book').innerHTML='<input type="search" aria-label="'+t('Поиск','Search')+'" placeholder="'+t('Изделие или материал','Product or material')+'"><select aria-label="'+t('Навык','Skill')+'" id="ray">'+option('',t('Все навыки','All skills'))+Object.keys(info).map(k=>option(k,info[k][0])).join('')+'</select><select id="type" aria-label="'+t('Категория','Category')+'"></select><em id="matches"></em><div class="results"></div>';
 $('#ray').value=ray;
 function types(){let list=rows.filter(r=>!$('#ray').value||r[7]===$('#ray').value);$('#type').innerHTML=option('',t('Все категории','All categories'))+[...new Set(list.map(r=>r[5]))].map(k=>option(k,cat(k))).join('')}
 types();
 if(output){$('.book input').value=name(output)}
 $('.book input').oninput=()=>filter();$('#ray').onchange=()=>{types();filter()};$('#type').onchange=()=>filter();filter(output)
}
function filter(output){activeOutput=output||"";
 const q=$('.book input').value.trim().toLowerCase(),a=$('#ray').value,b=$('#type').value;
 let list=rows.map((r,i)=>i).filter(i=>{let r=rows[i];return output?r[1]===output:(!a||r[7]===a)&&(!b||r[5]===b)&&[name(r[1]),place(r[3]),...r[6].map(([k])=>name(k))].join(' ').toLowerCase().includes(q)}).sort((a,b)=>name(rows[a][1]).localeCompare(name(rows[b][1]),document.documentElement.lang));
 $('#matches').textContent=t('Рецептов','Recipes')+' · '+list.length;
 $('.results').innerHTML=list.map(i=>{let r=rows[i];return item(r[1],place(r[3])+' · '+r[4]+t(' с',' s')+' · '+r[6].map(([k,n])=>name(k)+' ×'+n).join(', '),'pick:'+i)}).join('');
 $('.results').scrollTop=0;pick(list[0]??-1)
}
function pick(i){selected=i;qty=1;$('.chosen')?.classList.remove('chosen');$('.results [data-cmd="pick:'+i+'"]')?.classList.add('chosen');$('.detail').scrollTop=0;detail()}
function detail(){
 let r=rows[selected];
 if(!r){$('.detail').textContent=t('Рецептов не найдено. Измените запрос или фильтры.','No recipes found. Change your search or filters.');return}
 $('.detail').innerHTML='<div class="preview">'+img(r[1])+'<div class="head">'+name(r[1])+'</div><em>'+info[r[7]][0]+' · '+cat(r[5])+'</em>'+place(r[3])+'</div><div class="adjust">'+button('minus','−')+'<input type="number" aria-label="'+t('Число партий','Batches')+'" min="1" max="99" value="'+qty+'">'+button('plus','+')+'<button class="cta" data-cmd="add">'+t('В очередь','Queue')+'</button></div><div id="amount"></div>';
 $('.adjust input').oninput=e=>{qty=Math.min(99,Math.max(1,Math.floor(+e.target.value)||1));amount()};$('.adjust input').onchange=e=>e.target.value=qty;amount()
}
function amount(){let r=rows[selected];$('#amount').innerHTML='<div class="head">'+t('Выход','Output')+' × '+r[2]*qty+' · '+Math.round(r[4]*qty*100)/100+t(' с',' s')+'</div>'+r[6].map(([k,n])=>{let link=rows.some(x=>x[1]===k);return item(k,link?t('К рецептам →','View recipes →'):'',link?'make:'+k:'','× '+n*qty)}).join('')}
function start(){if(queue[0])queue[0].end=Date.now()+rows[queue[0].i][4]*1000*queue[0].q}
function remaining(){return Math.max(0,Math.ceil((queue[0].end-Date.now())/1000))+t(' с',' s')}
function cart(){$('.cart').innerHTML='<div class="head">'+t('Очередь','Queue')+' · '+queue.length+'</div><em>'+t('Изготовлено','Completed')+' · '+done+'</em>'+(queue.length?queue.map(({i,q},j)=>item(rows[i][1],'× '+q*rows[i][2]+' · '+(j?t('Ожидает','Waiting'):'<span class="clock">'+remaining()+'</span>'),'',button('remove:'+j,'×'))).join(''):'<em>'+t('Выберите рецепт и добавьте партию.','Choose a recipe and queue a batch.')+'</em>')}
dlg.onclick=e=>{
 let b=e.target.closest('[data-cmd]');if(!b)return;
 let [a,v]=b.dataset.cmd.split(':');
 if(a==='home')home();if(a==='close')dlg.close();if(a==='ray'||a==='all')book(v);if(a==='make')book('',v);
 if(a==='pick'){pick(+v);if(matchMedia('(max-width:780px)').matches)$('.detail').scrollIntoView({block:'start'})}
 if(a==='plus'||a==='minus'){qty=Math.min(99,Math.max(1,qty+(a==='plus'?1:-1)));$('.adjust input').value=qty;amount()}
 if(a==='add'){queue.push({i:selected,q:qty});if(queue.length===1)start();cart();b.textContent=t('Добавлено ✓','Queued ✓')}
 if(a==='remove'){queue.splice(+v,1);if(+v===0)start();cart()}
};
dlg.onclose=()=>{clearInterval(timer);queue=[];done=0};
document.getElementById('openCraft').onclick=open;
document.addEventListener('keydown',e=>{if(e.code==='KeyC'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.target.closest('input,select,textarea')){e.preventDefault();if(dlg.open)dlg.close();else open()}})

let activeOutput='';
dlg.snapshot=()=>({
 done,queue:queue.map(q=>({...q,key:JSON.stringify(rows[q.i])})),qty,
 key:JSON.stringify(rows[selected]),book:!!$('.book input'),output:activeOutput,
 search:$('.book input')?.value,ray:$('#ray')?.value,type:$('#type')?.value,
 list:$('.results')?.scrollTop,detail:$('.detail')?.scrollTop
});
dlg.resume=s=>{
 if(!s)return;
 const index=key=>rows.findIndex(r=>JSON.stringify(r)===key);
 done=s.done;queue=s.queue.map(q=>({...q,i:index(q.key)})).filter(q=>q.i>=0);
 open();
 if(!s.book)return;
 book(s.ray,s.output);
 $('.book input').value=s.search;$('#type').value=s.type;filter(s.output);
 const i=index(s.key);
 if(i>=0){pick(i);qty=s.qty;detail()}
 $('.results').scrollTop=s.list;$('.detail').scrollTop=s.detail;
};

})();

