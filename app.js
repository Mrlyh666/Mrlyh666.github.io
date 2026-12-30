const $=selector=>document.querySelector(selector), root=document.documentElement;
const make=(tag,parent,text='')=>{const el=document.createElement(tag); el.textContent=text;parent.append(el);return el};
const icons=[
'M3 10 12 3l9 7v11h-6v-7H9v7H3Z',
'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 8 0 0 1 16 0',
'M2 6q0-2 2-2h6l3 3h7q2 0 2 2v9q0 2-2 2H4q-2 0-2-2Z M3 10h18',
'M9 3h6M10 3v7L4 19q-1 2 2 2h12q3 0 2-2l-6-9V3M8 15h8',
'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',
'M3 3h18v18H3ZM3 17l6-6 4 4 3-3 5 5M16 7h.2',
'M4 5h16M4 12h16M4 19h16',
'M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5',
'M3 7h4m4 0h10M3 17h10m4 0h4M11 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M17 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0'];
function icon(i){return '<svg width="22" height="22" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[i]+'"/></svg>'}
const titles={home:'首页',about:'关于',projects:'项目',research:'科研',posts:'博客',photos:'相册',prefs:'外观设置'};
const gh='https://github.com/'+profile.github;
$('h1').textContent=profile.name;
document.title=profile.name+' · LumiOS';
$('.handle').textContent='@'+profile.github;
$('#git').href=gh; $('#bio').textContent=profile.bio;
if(profile.avatar)make('img',$('.avatar')).src=profile.avatar;
else $('.avatar').textContent=profile.name[1]||profile.name[0];
function link(parent,title,url){
 const a=make('a',parent,title+' ↗');a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a
}
function project(parent,item){
 link(make('h3',parent),item.title,item.url||gh+'/'+item.title);
 make('small',parent,item.tech);make('p',parent,item.text);
}
let index=0;
function showProject(n){
 const list=profile.projects;
 if(!list.length){$('.feature').hidden=true;return}
 index=(n+list.length)%list.length;
 $('#featured').replaceChildren();$('#dots').replaceChildren();
 project($('#featured'),list[index]);
 list.forEach((_,i)=>make('i',$('#dots')).className=i===index?'on':'');
}
showProject(0);
$('#prev').onclick=()=>showProject(index-1);
$('#next').onclick=()=>showProject(index+1);
function tick(){
 const now=new Date(), timeZone='Asia/Shanghai';
 $('time').dateTime=now.toISOString();
 $('time').textContent=now.toLocaleTimeString('zh-CN',{timeZone,hour:'2-digit',minute:'2-digit',hour12:false});
 $('#date').textContent=now.toLocaleDateString('zh-CN',{timeZone,month:'long',day:'numeric'})+'\n'+now.toLocaleDateString('zh-CN',{timeZone,weekday:'long'});
}
tick();setInterval(tick,10000);
const defaults={blackEdition:true,wall:3,theme:1,opacity:68,blur:22,motion:true,read:false};
let prefs={...defaults};
try{
 const saved=JSON.parse(localStorage.getItem('lumi-v1'));
 if(saved && !saved.blackEdition){
   if(saved.theme===0)saved.theme=1;
   if(saved.wall===0)saved.wall=3;
 }
 Object.assign(prefs,saved);
}catch{}
prefs.blackEdition=true;
const dark=matchMedia('(prefers-color-scheme:dark)'), reduce=matchMedia('(prefers-reduced-motion:reduce)');
let z=10, active='home', custom='';
const windows={}, buttons={};
function highlight(id){
 active=id;
 for(const [key,button] of Object.entries(buttons))button.setAttribute('aria-pressed',String(id===key));
}
function hide(id,min=false){
 const w=windows[id];w.hidden=true;
 buttons[id]?.classList.toggle('min',min);
 if(!min){w.classList.remove('max');w.style.cssText='';w.scrollTop=0}
 const top=Object.values(windows).filter(el=>!el.hidden).sort((a,b)=>+b.style.zIndex- +a.style.zIndex)[0];
 highlight(prefs.read?'home':top?.id||'home');
 (top&&!prefs.read?top:buttons[id]||$('#settings')).focus({preventScroll:true});
}
function openPage(id){
 if(id==='home'){
   for(const w of Object.values(windows))if(!w.hidden&&(!prefs.read||w.id==='prefs'))hide(w.id,true);
   scrollTo(0,0);highlight(id);return;
 }
 const w=windows[id];
 if(innerWidth<=760&&!prefs.read)for(const other of Object.values(windows))if(other!==w)other.hidden=true;
 if(prefs.read&&id!=='prefs'){
   windows.prefs.hidden=true;w.scrollIntoView();highlight(id);return;
 }
 buttons[id]?.classList.remove('min');
 w.hidden=false;w.style.zIndex=++z;highlight(id);
 w.focus({preventScroll:true});
}
function createWindow(id,title){
 const w=windows[id]=make('section',$('#pages'));w.id=id;w.className='glass window';w.hidden=true;w.tabIndex=-1;
 w.setAttribute('aria-label',title);
 const bar=make('div',w);bar.className='bar';make('strong',bar,title);
 for(const [label,sign,action] of [['最小化','−',()=>hide(id,true)],['最大化或还原','□',()=>w.classList.toggle('max')],['关闭','×',()=>hide(id)]]){
   if(id==='prefs'&&sign==='−')continue;
   const b=make('button',bar,sign);b.title=label;b.setAttribute('aria-label',label);b.onclick=action;
 }
 w.onpointerdown=()=>{if(!prefs.read||id==='prefs'){w.style.zIndex=++z;highlight(id)}};
 bar.onpointerdown=e=>{
  if(e.target.closest('button')||w.classList.contains('max')||innerWidth<=760||prefs.read)return;
  const r=w.getBoundingClientRect();bar.setPointerCapture(e.pointerId);
  bar.onpointermove=m=>{
    w.style.transform='none';
    w.style.left=Math.max(0,Math.min(innerWidth-r.width,r.left+m.clientX-e.clientX))+'px';
    w.style.top=Math.max(0,Math.min(innerHeight-r.height-115,r.top+m.clientY-e.clientY))+'px';
  };
  bar.onlostpointercapture=()=>bar.onpointermove=null;
 };
 const body=make('div',w);body.className='content';
 if(id==='prefs'){body.append($('#preferences').content.cloneNode(true));return}
 if(id==='about'){
  make('h2',body,profile.name);make('p',body,profile.bio);
  make('p',body,[...new Set(profile.projects.map(p=>p.tech))].join('  /  '));
  link(body,'GitHub @'+profile.github,gh);return;
 }
 const items=profile[id];
 if(!items.length)make('p',body,({research:'暂无公开的科研成果。',posts:'还没有发布文章。',photos:'相册里还没有照片。'})[id]);
 items.forEach(item=>{
   const card=make('article',body);
   if(id==='projects')project(card,item);
   else{
    if(id==='photos'){const img=make('img',card);img.loading='lazy';img.src=item.url;img.alt=item.title}
    const h=make('h3',card);if(item.url)link(h,item.title,item.url);else h.textContent=item.title;
    if(item.text)make('p',card,item.text);
   }
 });
 if(id==='projects')link(body,'全部仓库',gh+'?tab=repositories');
}
Object.entries(titles).forEach(([id,title],i)=>{
 if(id!=='home')createWindow(id,title);
 if(id==='prefs')return;
 const b=buttons[id]=make('button',$('nav'));b.innerHTML=icon(i)+title;b.onclick=()=>openPage(id);
});
['mode','full','settings'].forEach((id,i)=>{const b=$('#'+id);b.innerHTML=icon(i+6);b.setAttribute('aria-label',b.title)});
$('#settings').onclick=()=>windows.prefs.hidden?openPage('prefs'):hide('prefs');
$('[data-open]').onclick=()=>openPage('about');
$('#full').hidden=!document.fullscreenEnabled;
$('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():root.requestFullscreen();
addEventListener('keydown',e=>{if(e.key==='Escape'&&active!=='home'&&(!prefs.read||active==='prefs'))hide(active)});
addEventListener('resize',()=>Object.values(windows).forEach(w=>w.style.left=w.style.top=w.style.transform=''));
function layout(){
 document.body.classList.toggle('read',prefs.read);
 $('#mode').title=prefs.read?'切换桌面模式':'切换长页浏览';$('#mode').setAttribute('aria-label',$('#mode').title);
 for(const w of Object.values(windows)){
  w.hidden=!prefs.read||w.id==='prefs';w.style.cssText='';w.classList.remove('max');buttons[w.id]?.classList.remove('min');
 }
 highlight('home');scrollTo(0,0);
}
$('#mode').onclick=()=>{prefs.read=!prefs.read;layout();apply()};
addEventListener('scroll',()=>{
 if(!prefs.read||!windows.prefs.hidden)return;
 let key='home';for(const w of Object.values(windows))if(w.id!=='prefs'&&w.getBoundingClientRect().top<innerHeight*.35)key=w.id;
 if(scrollY+innerHeight>=document.documentElement.scrollHeight-1)key='photos';
 highlight(key);
},{passive:true});
function apply(){
 root.classList.toggle('light',prefs.theme===2||(!prefs.theme&&!dark.matches));
 root.classList.toggle('still',!prefs.motion||reduce.matches);
 root.style.setProperty('--alpha',prefs.opacity/100);
 root.style.setProperty('--blur',prefs.blur+'px');
 try{localStorage.setItem('lumi-v1',JSON.stringify(prefs))}catch{}
}
function settings(){
 for(const key of ['wall','theme','opacity','blur','motion']){
  const input=$('#'+key),field=input.tagName==='SELECT'?'selectedIndex':key==='motion'?'checked':'value';
  input[field]=prefs[key];input.oninput=()=>{
   prefs[key]=key==='motion'?input.checked:Number(input[field]);
   if(key==='wall'){custom='';$('#file').value='';landscape()}
   apply();
  };
 }
}
$('#reset').onclick=()=>{prefs={...defaults};custom='';$('#file').value='';settings();apply();landscape();layout()};
$('#file').onchange=async e=>{
 const f=e.target.files[0];if(!f)return;
 try{
  const img=await createImageBitmap(f),box=document.createElement('canvas'),scale=Math.min(1,1920/Math.max(img.width,img.height));
  box.width=img.width*scale;box.height=img.height*scale;box.getContext('2d').drawImage(img,0,0,box.width,box.height);
  img.close();custom=box.toDataURL('image/jpeg',.82);landscape();
 }catch{alert('图片无法读取，请换一张图片。')}
};
dark.onchange=reduce.onchange=apply;
settings();layout();apply();
for(const el of document.querySelectorAll('.glass'))el.onpointermove=e=>{
 if(root.classList.contains('still')||e.pointerType!=='mouse')return;
 const r=el.getBoundingClientRect();
 el.style.setProperty('--x',e.clientX-r.left+'px');el.style.setProperty('--y',e.clientY-r.top+'px');
};

const lens=document.createElement('canvas');
lens.width=lens.height=96;
const ctx=lens.getContext('2d'), map=ctx.createImageData(96,96);
for(let i=0;i<9216;i++){
  const x=i%96-47.5,y=Math.floor(i/96)-47.5,r=Math.hypot(x,y);
  const strength=Math.sin(Math.PI*Math.min(1,Math.max(0,(r-29)/19)));
  map.data.set([128-x*strength*2.5,128-y*strength*2.5,128,255],4*i);
}
ctx.putImageData(map,0,0);
document.querySelector('#map').setAttribute('href',lens.toDataURL());
if(CSS.supports('backdrop-filter','url(#lens) blur(2px)'))
  document.querySelector('.avatar').style.backdropFilter='url(#lens) blur(2px) saturate(160%)';


const sky=$('#sky');
function landscape(){
 try{if(custom)localStorage.setItem('lumi-photo',custom);else localStorage.removeItem('lumi-photo')}catch{}
 const c=sky.getContext('2d'),w=innerWidth,h=innerHeight,d=Math.min(1.6,devicePixelRatio);
 sky.width=w*d;sky.height=h*d;c.scale(d,d);
 sky.style.background=custom?'center / cover url('+custom+')':'';
 if(custom)return;
 let seed=810;
 const rand=()=> (seed=seed*16807%2147483647)/2147483647;
 if(prefs.wall===3){
  c.fillStyle='#030405';c.fillRect(0,0,w,h);
  const radius=Math.hypot(w,h)*.71,cx=w*.61,cy=h*.09+radius;
  const glow=c.createRadialGradient(cx,cy,0,cx,cy,radius+h*.34);
  const rim=radius/(radius+h*.34);
  for(const [at,color] of [[0,'#020304'],[rim*.78,'#050608'],[rim*.962,'#11151a'],[rim*.996,'#363d46'],[rim,'#cad9e8'],[rim+.001,'#677681'],[rim+.009,'#222830'],[1,'#030405']])glow.addColorStop(at,color);
  c.fillStyle=glow;c.fillRect(0,0,w,h);
  for(let i=0;i<w*h/1050;i++){
   const x=rand()*w,y=rand()*h;
   if(Math.hypot(x-cx,y-cy)<radius)continue;
   c.fillStyle='rgba(230,241,255,'+rand()*.8+')';
   c.fillRect(x,y,1.3,1.3);
  }
  c.lineWidth=.75;
  for(let i=0;i<38;i++){
   c.strokeStyle='rgba(173,199,222,'+(.04+.26*Math.pow(Math.cos(i*.08),4))+')';
   c.beginPath();
   for(let x=0;x<=w+3;x+=3){
    const u=x/w;
    c.lineTo(x,h*(.74+i*.007+.12*Math.sin(6*u-.07*i)+.06*Math.cos(12*u+.04*i)));
   }
   c.stroke();
  }
  return;
 }
 const night=prefs.wall===1;
 const palette=[
 ['#122344','#536eac','#ed9da0','#ffe2ab','#655176','#111e41'],
 ['#040a20','#102753','#246892','#77e4da','#1a536c','#031633'],
 ['#3d77ac','#8bbbe0','#ffd2b0','#fff8e1','#7699be','#264368']
 ][prefs.wall];
 const gradient=c.createLinearGradient(0,0,0,h);
 [0,.25,.47,.61,.63,1].forEach((v,i)=>gradient.addColorStop(v,palette[i]));
 c.fillStyle=gradient;c.fillRect(0,0,w,h);
 for(let i=0;i<w*h/2000;i++){
  c.fillStyle='rgba(255,255,255,'+rand()*.7+')';
  c.beginPath();c.arc(rand()*w,rand()*h*.38,rand(),0,7);c.fill();
 }
 if(night){
  for(let x=0;x<w;x++){
   let y=h*(.23+.12*Math.sin(x/w*7)+.04*Math.cos(x/w*17));
   const glow=c.createLinearGradient(0,y-h*.26,0,y+h*.07);
   glow.addColorStop(0,'transparent');glow.addColorStop(.78,'rgba(70,255,204,'+(.25+.12*rand())+')');glow.addColorStop(1,'transparent');
   c.fillStyle=glow;c.fillRect(x,0,1,h*.6);
  }
 }
 const sx=w*.875,sy=h*.28;
 const halo=c.createRadialGradient(sx,sy,0,sx,sy,h*.3);
 halo.addColorStop(0,'#fff1bc99');halo.addColorStop(1,'#ffb29500');
 c.fillStyle=halo;c.fillRect(0,0,w,h);
 c.fillStyle='#fff5d8';c.beginPath();c.arc(sx,sy,Math.min(w,h)*.035,0,7);c.fill();
 for(let i=0;i<6;i++){
  c.fillStyle='rgba(9,25,59,'+(.22+i*.09)+')';c.beginPath();c.moveTo(0,.62*h);
  let noise=0;
  for(let x=0;x<=w;x++){
   const u=x/w;noise=noise*.97+rand()*2-1;
   let y=.46+i*.035-.3*Math.abs(u-.5)+.064*Math.sin(8*u+i*1.9)+.035*Math.cos(23*u+i)+.007*Math.sin(86*u+i);
   c.lineTo(x,Math.min(.62*h,y*h+noise));
  }
  c.lineTo(w,h*.62);c.fill();
 }
 c.save();c.beginPath();c.rect(0,h*.62,w,h*.38);c.clip();c.translate(0,h*1.24);c.scale(1,-1);c.globalAlpha=.74;
 c.drawImage(sky,0,0,w,h);c.restore();
 for(let i=0;i<w*2;i++){
  const v=rand(),x=rand()*w;
  c.fillStyle=Math.abs(x-sx)<rand()*w*.08?'#ffe5ae55':'#bedcff21';
  c.fillRect(x,h*(.62+.38*v),rand()*36*v+3,rand()*1.4);
 }
 const fade=c.createLinearGradient(0,h*.61,0,h);fade.addColorStop(0,'#10294600');fade.addColorStop(1,'#06112def');
 c.fillStyle=fade;c.fillRect(0,h*.61,w,h*.39);
}
try{custom=localStorage.getItem('lumi-photo')||''}catch{}
let timer;addEventListener('resize',()=>{clearTimeout(timer);timer=setTimeout(landscape,120)});
landscape();

addEventListener('pointermove',e=>{
 if(root.classList.contains('still')||e.pointerType!=='mouse')return;
 sky.style.setProperty('--dx',(0.5-e.clientX/innerWidth)*14+'px');
 sky.style.setProperty('--dy',(0.5-e.clientY/innerHeight)*10+'px');
},{passive:true});
