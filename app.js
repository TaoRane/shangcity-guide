'use strict';
const $=(selector,context=document)=>context.querySelector(selector);
const $$=(selector,context=document)=>[...context.querySelectorAll(selector)];
const pressed=(selector,key,value)=>$$(selector).forEach(button=>button.setAttribute('aria-pressed',String(button.dataset[key]===value)));
const gs=window.gsap,reducer=window.matchMedia('(prefers-reduced-motion: reduce)');const animate=()=>gs&&!reducer.matches;
const scenes=SITE_CONTENT.scenes;let currentShot=0,introTimer,introRunning=false;
function setShot(index,motion=true){const shots=$$('[data-shot]'),[kicker,title,note]=scenes[index];shots.forEach((n,i)=>{n.classList.toggle('shown',i===index);n.setAttribute('aria-hidden',String(i!==index));});if(gs){gs.killTweensOf(shots);gs.set(shots,{clearProps:'opacity,transform,transformOrigin,zIndex'});}if(motion&&animate()){const old=shots[currentShot],next=shots[index];if(index!==currentShot)gs.fromTo(old,{scale:1,opacity:1,zIndex:0},{scale:2.25,opacity:0,transformOrigin:currentShot===0?'67% 49%':'56% 42%',duration:.78,ease:'power2.inOut'});gs.fromTo(next,{opacity:index===currentShot?1:0,scale:index===4?1.13:.96,zIndex:1},{opacity:1,scale:1,duration:.86,ease:'power2.out'});}currentShot=index;$('#scopeKicker').textContent=kicker;$('#scopeTitle').textContent=title;$('#scopeNote').textContent=note;pressed('[data-frame]','frame',String(index));}
function endIntro(){clearTimeout(introTimer);introRunning=false;$('#startIntro span').textContent='重播开场';}function startIntro(){if(introRunning){endIntro();return;}setShot(0,false);introRunning=true;$('#startIntro span').textContent='暂停镜头';const tick=i=>{introTimer=setTimeout(()=>{setShot(i);if(i===scenes.length-1)endIntro();else tick(i+1);},i===1?1950:2450);};tick(1);}$('#startIntro').addEventListener('click',startIntro);$$('[data-frame]').forEach(b=>b.addEventListener('click',()=>{endIntro();setShot(+b.dataset.frame);}));setShot(0,false);
const plan=SITE_CONTENT.plan;$$('[data-plan]').forEach(b=>b.addEventListener('click',()=>{const key=b.dataset.plan;pressed('[data-plan]','plan',key);$$('[data-zone]').forEach(z=>z.classList.toggle('active',z.dataset.zone===key));$('#planKicker').textContent=plan[key].kicker;$('#planName').textContent=plan[key].title;$('#planText').textContent=plan[key].text;$('#planPhoto').src=`assets/${plan[key].image}`;$('#planPhoto').alt=plan[key].alt;$('#planPhotoCaption').textContent=plan[key].caption;}));
const life=SITE_CONTENT.life;function labeled(id,label,text){const strong=document.createElement('strong');strong.textContent=label;$('#'+id).replaceChildren(strong,document.createTextNode('　'+text));}$$('[data-life]').forEach(b=>b.addEventListener('click',()=>{const [k,n,e,i,image,caption]=life[b.dataset.life];pressed('[data-life]','life',b.dataset.life);$('#lifeKicker').textContent=k;$('#lifeName').textContent=n;labeled('lifeEvidence','考古线索',e);labeled('lifeImagine','场景细节',i);$('#lifeSource img').src=`assets/${image}`;$('#lifeSource img').alt=caption;$('#lifeSource figcaption').textContent=caption;}));
const stage=$('#gameStage'), stack=$('#soilStack'), hammer=$('.rammer'), impact=$('.impact'), gameAction=$('#gameAction'), keyStrike=$('#keyStrike');
const boardButtons=$$('.form-board');
let layers=0, hits=0, loose=null, sweeping=false, strikeTimer=0;
function tellGame(title,body){$('#gameTitle').textContent=title;$('#gameInfo').textContent=body;}
function steps(active){$$('.build-steps span').forEach((x,i)=>x.classList.toggle('active',i===active));}
function countProgress(){ $('#layerMeter').textContent=`${layers} / 3 层`;$('#gameProgress').setAttribute('aria-valuenow',layers);$$('#gameProgress span').forEach((x,i)=>x.classList.toggle('done',i<layers)); }
function clearBuild(){clearTimeout(strikeTimer);sweeping=false;layers=0;hits=0;loose=null;stack.replaceChildren();boardButtons.forEach(b=>{b.disabled=true;b.classList.remove('placed');b.setAttribute('aria-pressed','false');});stage.classList.remove('can-strike','on-target');hammer.classList.remove('swing');keyStrike.hidden=true;gameAction.disabled=true;gameAction.textContent='选择黄土';steps(0);countProgress();}
function resetGame(){clearBuild();pressed('[data-soil]','soil','');$('#soilFeedback').textContent=SITE_CONTENT.game.initial[1];tellGame(...SITE_CONTENT.game.initial);}
$$('[data-soil]').forEach(b=>b.addEventListener('click',()=>{
 const k=b.dataset.soil;
 if(b.getAttribute('aria-pressed')==='true')return;
 clearBuild();pressed('[data-soil]','soil',k);
 if(k!=='loess'){$('#soilFeedback').textContent=SITE_CONTENT.game.materials[k][0];tellGame(SITE_CONTENT.game.wrongTitle,SITE_CONTENT.game.wrongPrompt);return;}
 $('#soilFeedback').textContent=SITE_CONTENT.game.materials.loess[0];tellGame(...SITE_CONTENT.game.boards);boardButtons.forEach(board=>board.disabled=false);steps(1);gameAction.textContent='先放夹板';
}));
boardButtons.forEach(b=>b.addEventListener('click',()=>{
 b.classList.add('placed');b.setAttribute('aria-pressed','true');b.disabled=true;
 if(boardButtons.every(x=>x.classList.contains('placed'))){tellGame(...SITE_CONTENT.game.ready);gameAction.disabled=false;gameAction.textContent='＋ 倒入一层';steps(2);}
}));
function moveTool(surface,x,y){const r=surface.getBoundingClientRect();surface.style.setProperty('--tool-x',`${x-r.left}px`);surface.style.setProperty('--tool-y',`${y-r.top}px`);return r;}
function nearSoil(x,y){if(!loose)return false;const r=loose.getBoundingClientRect();return x>=r.left-8&&x<=r.right+8&&y>=r.top-37&&y<=r.bottom+16;}
function swingClass(el,cls){el.classList.remove(cls);void el.offsetWidth;el.classList.add(cls);}
function startLayer(){
 if(layers>=3){resetGame();return;}
 if(gameAction.disabled||loose)return;
 loose=document.createElement('span');loose.className='soil fall';stack.appendChild(loose);hits=0;
 stage.classList.add('can-strike');gameAction.disabled=true;gameAction.textContent='已夯 0 / 3 下';keyStrike.hidden=false;steps(3);
 const r=loose.getBoundingClientRect();moveTool(stage,r.left+r.width*.5,r.top);
 tellGame(SITE_CONTENT.game.layer[0].replace('{n}',layers+1),SITE_CONTENT.game.layer[1]);
}
function strike(x,y){
 if(!loose||sweeping)return;
 if(!nearSoil(x,y)){$('#gameInfo').textContent=SITE_CONTENT.game.miss;return;}
 sweeping=true;const r=moveTool(stage,x,y);stage.style.setProperty('--impact-x',`${x-r.left}px`);stage.style.setProperty('--impact-y',`${y-r.top}px`);
 swingClass(hammer,'swing');swingClass(impact,'puff');
 strikeTimer=setTimeout(()=>{
  hits++;loose.classList.add(`hit${hits}`);hammer.classList.remove('swing');sweeping=false;
  if(hits<3){gameAction.textContent=`已夯 ${hits} / 3 下`;$('#gameInfo').textContent=`这层土变紧了，再夯 ${3-hits} 下。`;return;}
  layers++;loose=null;countProgress();stage.classList.remove('can-strike','on-target');keyStrike.hidden=true;gameAction.disabled=false;
  if(layers===3){tellGame(...SITE_CONTENT.game.complete);gameAction.textContent='⟲ 再施工一次';}
  else{tellGame(SITE_CONTENT.game.hit[1],SITE_CONTENT.game.hit[2]);gameAction.textContent='＋ 倒入下一层';steps(2);}
 },reducer.matches?0:145);
}
function aimHammer(e){if(!loose)return;moveTool(stage,e.clientX,e.clientY);stage.classList.toggle('on-target',nearSoil(e.clientX,e.clientY));}
stage.addEventListener('pointerenter',aimHammer);stage.addEventListener('pointermove',aimHammer);
stage.addEventListener('pointerdown',e=>{if(loose&&(e.button===0||e.button===2))strike(e.clientX,e.clientY);});
stage.addEventListener('contextmenu',e=>{if(loose||sweeping)e.preventDefault();});
gameAction.addEventListener('click',startLayer);$('#gameReset').addEventListener('click',resetGame);keyStrike.addEventListener('click',()=>{if(loose){const r=loose.getBoundingClientRect();strike(r.left+r.width*.5,r.top);}});resetGame();

const artifacts=SITE_CONTENT.artifacts;
const digWall=$('.dig-wall'),brush=$('.brush-cursor'),dust=$('.dig-dust'),artifactSlots=$$('[data-artifact]'),found=new Set();
function showArtifact(k){const [tag,title,text,file,credit]=artifacts[k];$('#artifactKicker').textContent=`发掘记录 / ${tag}`;$('#artifactTitle').textContent=title;$('#artifactText').textContent=text;$('#artifactImage').src=`assets/${file}`;$('#artifactImage').alt=credit;$('#artifactCredit').textContent=credit;$('#artifactFigure').hidden=false;pressed('[data-artifact-tab]','artifactTab',k);pressed('[data-artifact]','artifact',k);}
function discover(slot){
 const k=slot.dataset.artifact;if(found.has(k)){showArtifact(k);return;}
 found.add(k);slot.classList.add('found');slot.disabled=false;slot.tabIndex=0;
 $(`[data-artifact-tab="${k}"]`).classList.add('ready');showArtifact(k);
 $('#digMeter').style.width=`${found.size*25}%`;$('#digProgress').setAttribute('aria-valuenow',found.size);
 $('#digHint').textContent=found.size===4?'四条线索已找到，可以逐件翻看。':`已找到 ${found.size} / 4 条线索。继续刷开其他浅痕。`;
}
const aimBrush=e=>moveTool(digWall,e.clientX,e.clientY);
digWall.addEventListener('pointerenter',aimBrush);digWall.addEventListener('pointermove',aimBrush);
digWall.addEventListener('pointerdown',e=>{
 if(e.button!==0&&e.button!==2)return;
 aimBrush(e);swingClass(brush,'sweep');swingClass(dust,'puff');
 const nearest=artifactSlots.map(slot=>{const r=slot.getBoundingClientRect();return [slot,Math.hypot(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2),Math.max(33,r.width*.49)];}).sort((a,b)=>a[1]-b[1])[0];
 if(nearest[1]<=nearest[2])discover(nearest[0]);else $('#digHint').textContent='这里是土。把刷毛移到一处浅痕上再刷。';
});
brush.addEventListener('animationend',()=>brush.classList.remove('sweep'));
digWall.addEventListener('pointerleave',()=>brush.classList.remove('sweep'));
digWall.addEventListener('contextmenu',e=>e.preventDefault());
artifactSlots.forEach(slot=>slot.addEventListener('click',()=>showArtifact(slot.dataset.artifact)));
$$('[data-artifact-tab]').forEach(b=>b.addEventListener('click',()=>discover($(`[data-artifact="${b.dataset.artifactTab}"]`))));
$('#digReset').addEventListener('click',()=>{
 found.clear();artifactSlots.forEach(slot=>{slot.classList.remove('found');slot.disabled=true;slot.tabIndex=-1;slot.setAttribute('aria-pressed','false');});
 $$('[data-artifact-tab]').forEach(b=>{b.classList.remove('ready');b.setAttribute('aria-pressed','false');});
 $('#digMeter').style.width='0';$('#digProgress').setAttribute('aria-valuenow',0);$('#digHint').textContent='移动刷子，点击土面的四处浅痕。';
 $('#artifactKicker').textContent='考古手记';$('#artifactTitle').textContent='土下面藏着什么？';$('#artifactText').textContent='从礼器、炊具、粮食和文字，读懂一座城的日常。';$('#artifactFigure').hidden=true;
});
const strata=SITE_CONTENT.strata;
$$('[data-stratum]').forEach(b=>b.addEventListener('click',()=>{pressed('[data-stratum]','stratum',b.dataset.stratum);$('#stratumDetail').textContent=strata[b.dataset.stratum];$('.strata-profile').dataset.layer=b.dataset.stratum;}));
const casting=SITE_CONTENT.casting;
let castTimer;
function castStep(i){$('#castAnimation').dataset.step=i;$('#castCounter').textContent=`0${i+1} / 03`;pressed('[data-cast]','cast',String(i));$('#castDetail').textContent=casting[i];}
function stopCasting(){clearTimeout(castTimer);castTimer=null;$('#playCasting').textContent='▶ 播放工序';}
$$('[data-cast]').forEach(b=>b.addEventListener('click',()=>{stopCasting();castStep(+b.dataset.cast);}));
$('#playCasting').addEventListener('click',()=>{
 if(castTimer){stopCasting();return;}
 $('#playCasting').textContent='Ⅱ 暂停';
 const show=i=>{castStep(i);castTimer=setTimeout(()=>i<2?show(i+1):stopCasting(),2500);};show(0);
});
const answers=SITE_CONTENT.qa;function appendMessage(text,kind){const p=document.createElement('p');p.className=kind;p.textContent=text;$('#chatLog').appendChild(p);$('#chatLog').scrollTop=$('#chatLog').scrollHeight;return p;}let answerTimer=[];function askQuestion(raw){const q=raw.trim();if(!q)return;appendMessage(q,'user');$('#qaInput').value='';const thinking=appendMessage('正在查阅遗址资料','bot thinking');const exact=answers.slice(0,3).find(a=>q===a[0]);const answer=exact?exact[1]:answers[Math.floor(Math.random()*answers.length)][1];let i=0;answerTimer.push(setTimeout(()=>{thinking.classList.remove('thinking');thinking.textContent='';const tick=()=>{if(i<answer.length){thinking.textContent+=answer[i++];$('#chatLog').scrollTop=$('#chatLog').scrollHeight;answerTimer.push(setTimeout(tick,24));}};tick();},850));}$$('[data-question]').forEach(b=>b.addEventListener('click',()=>askQuestion(b.dataset.question)));$('#qaForm').addEventListener('submit',e=>{e.preventDefault();askQuestion($('#qaInput').value);});
const tracks=SITE_CONTENT.narration;const voice=$('#voice'),player=$('#player');let playing=null,activeAudioButton=null;function syncAudio(){$$('[data-track]').forEach(b=>{const active=playing===b.dataset.track&&!voice.paused&&!voice.ended;b.setAttribute('aria-pressed',String(active));b.firstChild.textContent=active?'Ⅱ ':'▶ ';b.querySelector('span').textContent=active?'暂停解说':'AI 解说';});}for(const ev of ['play','pause','ended'])voice.addEventListener(ev,syncAudio);$$('[data-track]').forEach(b=>b.addEventListener('click',()=>{const key=b.dataset.track,same=playing===key,[title,text]=tracks[key];activeAudioButton=b;if(same&&!voice.paused){voice.pause();return;}if(!same){voice.src=`assets/${key}.mp3`;playing=key;}player.hidden=false;$('#audioLabel').textContent=`AI 解说 · ${title}`;$('#transcript').textContent=text;if(voice.ended)voice.currentTime=0;voice.play().catch(()=>{if(playing===key&&!player.hidden&&voice.error)$('#audioLabel').textContent=`解说音频未能播放 · ${title}`;});}));$('#stopAudio').addEventListener('click',()=>{voice.pause();voice.currentTime=0;player.hidden=true;activeAudioButton?.focus({preventScroll:true});});
const nav=$$('.mast nav a');function navSet(id){const anchor={intro:'#intro',plan:'#plan',earth:'#earth',life:'#life',archaeology:'#archaeology',recon:'#recon',qa:'#qa'}[id]||'#intro';nav.forEach(a=>{if(a.hash===anchor)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});}nav.forEach(a=>a.addEventListener('click',()=>navSet(a.hash.slice(1))));if(gs&&window.ScrollTrigger){gs.registerPlugin(ScrollTrigger);$$('#main > section').forEach(section=>ScrollTrigger.create({trigger:section,start:'top 38%',end:'bottom 38%',onEnter:()=>navSet(section.id),onEnterBack:()=>navSet(section.id)}));if(!reducer.matches)$$('.section .heading h2').forEach(h=>gs.from(h,{x:12,opacity:.64,duration:.44,ease:'power2.out',scrollTrigger:{trigger:h,start:'top 95%',once:true}}));}



















