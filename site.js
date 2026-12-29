(() => {
'use strict';
const $ = selector => document.querySelector(selector);
const en = document.documentElement.lang === 'en';
const t = (cn,eng)=>en?eng:cn;
const key = document.body.className;
const hero = $('.hero'), poster = $('.scenery'), menu = $('#menu'), nav = $('#navigation');
const panel = $('#panel'), content = $('#content');
const sets = {home:['mountains','room','spa'],ski:['ski','class','parallel'],snow:['board','lift','mountains'],stay:['spa','room','parallel'],apres:['bar','lounge','books']};
const imagePath = name => ''+name+ (name.startsWith('coach')?'.svg':'.jpg');
const slides = sets[key];
let frame = 0, galleryIndex = 0, currentGallery = [];
function toggleMenu(state){
 nav.classList.toggle('open',state);
 menu.setAttribute('aria-expanded',String(state));
}
menu.onclick = ()=>toggleMenu(!nav.classList.contains('open'));
document.addEventListener('click',event=>{
 if(!menu.contains(event.target))toggleMenu(false);
});
matchMedia('(max-width:1060px)').addEventListener('change',()=>toggleMenu(false));
function step(num){
 frame = (frame + num + slides.length)%slides.length;
 hero.dataset.frame=frame;
 hero.style.setProperty('--progress',(frame+1)/slides.length*100+'%');
 poster.src=imagePath(slides[frame]);
 poster.style.transform = frame?'none':'';
 poster.style.objectPosition = frame?'center':'';
 $('.current').textContent = String(frame+1).padStart(2,'0');
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
   poster.animate([{opacity:.65},{opacity:1}],{duration:400});
}
function swipe(el,fn){
 let from;
 el.addEventListener('touchstart',e=>{from=e.touches.length===1?e.touches[0]:null},{passive:true});
 el.addEventListener('touchend',e=>{
  if(!from)return;
  const dx=e.changedTouches[0].clientX-from.clientX,dy=e.changedTouches[0].clientY-from.clientY;
  if(Math.abs(dx)>55&&Math.abs(dx)>1.6*Math.abs(dy))fn(dx<0?1:-1);
  from=null;
 },{passive:true});
}
document.querySelectorAll('[data-step]').forEach(button=>button.onclick=()=>step(Number(button.dataset.step)));
swipe(hero,step);
function show(html,mode=''){
 panel.className=mode;
 content.innerHTML=html;
 if(!panel.open)panel.showModal();
 panel.scrollTop=0;
 $('#close').focus({preventScroll:true});
}
$('#close').onclick=()=>panel.close();
panel.addEventListener('click',e=>{
 if(e.target!==panel)return;
 const r=panel.getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close();
});
function seePicture(n){
 galleryIndex=(galleryIndex+n+currentGallery.length)%currentGallery.length;
 $('#photo').src=imagePath(currentGallery[galleryIndex]);
 $('#count').textContent=(galleryIndex+1)+' / '+currentGallery.length;
}
function gallery(){
 currentGallery={home:['mountains','room','bath','lounge','bar'],ski:['ski','class','parallel','carving'],snow:['board','lift','mountains']}[key];
 galleryIndex=Math.max(currentGallery.indexOf(slides[frame]),0);
 show('<img id="photo" alt="'+t('氛围示意图','Concept image')+'"><div class="gallery-foot"><h2 id="panel-title">'+$('.play').textContent+'</h2><small id="count" aria-live="polite"></small>'+$('.more').innerHTML+'</div>','gallery');
 panel.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>seePicture(Number(b.dataset.step)));
 swipe($('#photo'),seePicture);
 seePicture(0);
}
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&nav.classList.contains('open')){toggleMenu(false);menu.focus()}
 if(!['ArrowRight','ArrowLeft'].includes(e.key))return;
 const direction=e.key==='ArrowRight'?1:-1;
 if(panel.open&&panel.classList.contains('gallery'))seePicture(direction);
 else if(!panel.open&&hero.contains(document.activeElement))step(direction);
});
const info={
 room:['room','MOUNTAIN ROOMS',t('山居客房','Mountain rooms'),t('在阿勒泰安顿下来，第二天吃过早餐再出发。欢迎告诉我们抵离日期、同行人数和床型偏好。','Settle in for the night and start your day with breakfast. Tell us your dates, party size and bed preferences.'),t('酒店规划 31 间客房，私汤安排因房型而异。请在预订前确认设施和开放日期。','The inn plans 31 rooms. Bath access depends on your room. Confirm amenities and opening dates in advance.')],
 bath:['bath','PRIVATE BATHS',t('住客私汤','Private baths'),t('白天在雪道上，傍晚回到山隐。可根据返程时间，提前咨询私汤时段。','After your last run, return for a warm soak. Ask about times that work with your return transfer.'),t('私汤与泳池仅向住客开放。请提前确认房型、使用时长和预约方式。','Baths and the pool are for hotel guests only. Confirm room type, duration and available times.')],
 dining:['bar','DINING',t('山间餐饮','Mountain dining'),t('住客可享用早餐，午餐与晚餐请提前预约。若想赶早场，请提前确认供餐时间。','Breakfast is for staying guests. Reserve lunch and dinner in advance. Ask about breakfast times before planning your first run.'),t('咨询时请注明用餐日期、人数和饮食偏好。','Please include your dining date, party size and dietary preferences.')],
 about:['mountains','ALTAY · XINJIANG',t('关于克兰山隐','About Kelan Inn'),t('克兰山隐位于新疆阿勒泰，规划 31 间客房。山居、私汤与预约餐饮，串起从清晨到夜晚的雪山假期。','Kelan Inn is a planned 31-room retreat in Altay, Xinjiang, bringing together mountain stays, private baths and dining by reservation.'),t('这里是筹备期预览，图片为氛围示意，开放日期与接待安排待确认。','This is a concept preview. Opening dates and guest services are yet to be confirmed.')],
 begin:['class','SKI  /  LEVEL 01',t('零基础入门','First time on skis'),t('适合第一次穿上双板的学员。先熟悉装备和平地移动，练习控速与刹停，再尝试转弯。','Get to know your equipment, move on flat terrain and practise slowing down and stopping before your first turns.')],
 parallel:['parallel','SKI  /  LEVEL 02',t('平行转弯进阶','Parallel turns'),t('适合已能完成犁式转弯的学员。从重心转换和双板配合开始，逐步练习连续平行转弯。','For skiers comfortable with wedge turns. Work on weight transfer and ski coordination to link parallel turns.')],
 carve:['carving','SKI  /  LEVEL 03',t('卡宾转弯专项','Carving'),t('适合能稳定平行转弯的学员。结合雪况与水平，练习立刃、压力控制与弧线变化。','For confident parallel skiers. Explore edging, pressure control and turn shape as conditions allow.')],
 evan:['coach0','SNOWBOARD  /  EVAN LIN',t('林川 · Evan Lin','Evan Lin · 林川'),t('零基础入门。先熟悉单板的前后刃，再练习推坡、落叶飘和控制滑行方向。','For first-time riders. Learn about heel and toe edges, side slipping and falling leaf drills.')],
 mia:['coach1','SNOWBOARD  /  MIA SU',t('苏晴 · Mia Su','Mia Su · 苏晴'),t('适合可以稳定推坡的学员。从换刃时机和重心移动入手，逐步把单个转弯连起来。','For riders who can side slip. Work on edge changes and weight shifts to link turns with confidence.')],
 alex:['coach2','SNOWBOARD  /  ALEX CHEN',t('陈远 · Alex Chen','Alex Chen · 陈远'),t('适合能连续换刃的学员。细看板刃留下的轨迹，练习刻滑时的弧线与节奏。','For riders linking turns. Study the tracks you leave and refine the shape and rhythm of your carves.')],
 nights:['room','SKI & STAY',t('山居两晚','Two nights'),t('两位住客共住一间客房，连住两晚。含两天双人早餐，午餐与晚餐可另行预约。','Share one room for two nights with breakfast for two on both days. Reserve lunch and dinner separately.')],
 duo:['parallel','SKI & STAY',t('双人滑雪课','A shared lesson'),t('两人同上一节 3 小时课程，单板或双板二选一。请提前告知两人的滑行经验，方便安排课程。','Share one three-hour ski or snowboard lesson. Let us know both guests’ experience so we can match your level.')],
 soak:['bath','SKI & STAY',t('住客私汤','Private bath'),t('双人套餐包含住客私汤。提前告知返店时间，我们将核对房型、可约时段与使用次数。','Private bathing is part of your stay. Share your return time to check room options, time slots and number of visits.')],
 lounge:['lounge','EXECUTIVE LOUNGE',t('行政酒廊','Executive lounge'),t('在窗边坐一会儿，和雪友聊一聊今天的雪道。小型分享与交流活动请提前咨询场次。','Settle by the window and share stories from the slopes. Ask about small gatherings and meet-ups.')],
 gym:['gym','FITNESS STUDIO',t('健身房','Fitness studio'),t('在一天的滑行之后，给自己留出放松的时间。开放时段、可用设施和住客使用规则待酒店确认。','Make time for yourself after a day on snow. Check opening times, equipment and guest access before visiting.')],
 books:['books','READING LOUNGE',t('书吧','Reading lounge'),t('留一段不被打扰的时间，挑一本书，在山间度过安静的夜晚。开放安排请向酒店确认。','Settle in with a book for a quiet evening in the mountains. Please confirm opening times with the inn.')]
};
function detail(id){
 const [image,label,title,desc,extra]=info[id];
 const portrait=image.startsWith('coach'),lesson=portrait||label.startsWith('SKI  /'),pkg=label==='SKI & STAY';
 const note=extra || (portrait?t('中文 / English　·　教练资料与插画为示例，实际师资和档期待确认。','Mandarin / English. Fictional profile for preview. Instructor and schedule subject to confirmation.'):lesson?t('教练将根据雪况与现场评估调整教学内容。','Your instructor will adapt the lesson to ability and snow conditions.'):pkg?t('含两人雪票、雪具租赁、往返接送。双人套餐总价请咨询。','Includes lift passes, equipment and return transfers for two. Please request a package quote.'):t('空间与开放安排为方案示意。','Proposed space, subject to availability.'));
 show('<img alt="" class="detail-img '+(portrait?'portrait':'')+'" src="'+imagePath(image)+'"><section class="sheet"><div class="label">'+label+'</div><h2 id="panel-title">'+title+'</h2><p>'+desc+'</p><p class="fine">'+note+'</p>'+(lesson?'<div class="price">¥1,800 '+t('/ 3 小时','/ 3 hrs')+'</div>':'')+'<button id="request" class="cta">'+(lesson?t('咨询课程档期','Check lesson dates'):t('咨询安排','Enquire'))+'</button></section>');
 $('#request').onclick=()=>ask(pkg?topics.stay:title,id);
}

const topics={
 home:t('山居住宿','Mountain stay'),
 ski:t('双板课程','Ski lesson'),
 snow:t('单板课程','Snowboard lesson'),
 stay:t('双人 3 天 2 晚 · 滑雪＋私汤住宿','Ski & Stay · 3 days, 2 nights for two'),
 apres:t('雪后生活','Après-ski')
};
function ask(subject=topics[key],id=''){
 const isPackage = subject===topics.stay;
 const lesson=['begin','parallel','carve','evan','mia','alex'].includes(id)||[topics.snow,topics.ski].includes(subject);
 const events=subject===topics.apres;
 const pick=t('暂未确定','To be decided');
 const eventNames=[...document.querySelectorAll('.perks h4')].map(e=>e.textContent);
 const options=events?[pick,...eventNames]:[pick,t('普通话','Mandarin'),t('英语','English'),t('粤语','Cantonese')];
 const optional=events||lesson||isPackage;
 const fieldName=events?t('感兴趣的活动','Event'):t('教学语言偏好','Preferred lesson language');
 const day=new Date();
 const min=new Date(day.getTime()-day.getTimezoneOffset()*60000).toISOString().slice(0,10);
 show('<form class="sheet"><div class="label">KELAN INN &nbsp; / &nbsp; ENQUIRY</div><h2 id="panel-title">'+subject+'</h2><p class="fine">'+t('填写意向即可生成一段咨询文字，复制后可发给接待人员。本预览不会发送信息或创建订单。','Create a message to copy and share with the team. This preview does not send requests or make reservations.')+'</p>'+
 '<div class="form-row"><label>'+t('意向日期','Preferred date')+'<input name="date" type="date" min="'+min+'"></label>'+
 '<label>'+t('人数','Guests')+'<input name="party" type="number" min="1" max="99" required value="'+(isPackage||!lesson?2:1)+'" '+(isPackage?'readonly':'')+'></label></div>'+
 (optional?'<label>'+fieldName+'<select name="preference">'+options.map(x=>'<option>'+x+'</option>').join('')+'</select></label>':'')+
 '<label>'+t('补充说明','Notes')+'<textarea name="notes" maxlength="400" placeholder="'+(lesson||isPackage?t('滑雪水平、儿童年龄、装备需求等','Ability, ages of children or equipment needs'):t('抵离时间、房型偏好或其他问题','Arrival time, room preferences or questions'))+'"></textarea></label>'+
 '<button class="cta" type="submit">'+t('生成咨询内容','Create message')+'</button></form>');
 const form=$('dialog form');
 form.onsubmit=event=>{
  event.preventDefault();
  const values=new FormData(form);
  const text=[t('你好，我想咨询','Hello, I’d like to enquire about ')+subject+t('。','.'),t('意向日期　','Date  ')+(values.get('date')||pick),t('人数　','Guests  ')+values.get('party'),optional&&fieldName+'　'+values.get('preference'),values.get('notes').trim(),t('请帮忙确认可约时间、费用明细和退改安排，谢谢！','Please confirm availability, total cost and cancellation terms. Thank you!')].filter(Boolean).join('\n');
  form.hidden=true;
  const summary=document.createElement('div');
  summary.className='sheet';
  form.querySelector('h2').id='draft-topic';
  summary.innerHTML='<div class="label">KELAN INN &nbsp; / &nbsp; ENQUIRY</div><h2 id="panel-title">'+t('咨询内容','Your enquiry')+'</h2><textarea readonly aria-labelledby="panel-title"></textarea><p class="fine">'+t('仅生成文字，尚未发送。','Draft only. Nothing has been sent.')+'</p><button class="cta" id="copy">'+t('复制内容','Copy message')+'</button><p role="status"></p><button class="look" id="edit">'+t('返回修改','Edit details')+'</button>';
  content.append(summary);
  const field=summary.querySelector('textarea');
  field.value=text;
  panel.scrollTop=0;
  $('#copy').focus({preventScroll:true});
  $('#edit').onclick=()=>{summary.remove();form.hidden=false;form.querySelector('h2').id='panel-title';form.elements.date.focus();};
  $('#copy').onclick=async()=>{
   let ok=false;
   try{await navigator.clipboard.writeText(text);ok=true}catch{
    field.focus();field.select();
    try{ok=document.execCommand('copy')}catch{}
   }
   summary.querySelector('[role=status]').textContent=ok?t('已复制，可粘贴到微信。','Copied. Paste into your chat app.'):t('请选中上方文字并手动复制。','Select the text above and copy it manually.');
  };
 };
}
document.querySelectorAll('[data-action]').forEach(el=>el.addEventListener('click',()=>{
 const id=el.dataset.action;
 if(id==='ask')ask();
 else if(id==='events')ask(topics.apres);
 else if(id==='gallery')gallery();
 else detail(id);
}));
})();
