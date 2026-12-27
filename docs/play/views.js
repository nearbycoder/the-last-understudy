import * as L from './layout.js';
import {cases,role,company,number,clock,secs,modes,motionNames,conditions,assists,years,post} from './program.js';
import {icon,mark,ornament,coffee,source} from '../deco.js';
import {cameo,portrait} from '../cameos.js';

const button=(id,txt,glyph='',style='outline',attrs='')=>
  '<button type="button" class="'+style+'" data-command="'+id+'" '+attrs+'>'+(glyph?icon(glyph):'')+txt+'</button>';
const close=(id='back')=>button(id,'','close','square dismiss','aria-label="Back"');
const head=(sub,title)=>'<span class="eyebrow">'+sub+'</span><h2>'+title+'</h2>';
const box=(html,classes='')=>'<section class="ticket '+classes+'">'+html+'</section>';
const row=html=>'<div class="row">'+html+'</div>';
const stack=html=>'<div class="stack">'+html+'</div>';
const small=txt=>'<p class="sub">'+txt+'</p>';
const subtitle=txt=>'<p class="sub" aria-live="polite" id="line">Rook · “'+txt+'”</p>';
const link=(href,txt,ico)=>'<a class="quiet-link" target="_blank" rel="noopener" href="'+href+'">'+icon(ico)+' '+txt+'</a>';
const yn=x=>x?'On':'Off';
const mail=s=>post.map((_,i)=>i).filter(i=>s[L.BADGES+i]===31);
const actions=(name,value,txt)=>button(name,'<span>'+txt+'</span><strong>'+value+' '+icon('right')+'</strong>','','option');
const tabs=(key,items,chosen)=>'<div class="tabs">'+items.map((name,i)=>button(key+':'+i,name,'','','aria-pressed="'+(i===chosen)+'"')).join('')+'</div>';
function funds(s) {
  return '<div class="totals"><span>'+icon('watch')+years(s[L.BANK])+' free</span><span>'+icon('page')+s[L.TOTAL]+' / 12 rescued</span></div>';
}
function labels(mask) {
  return '<span class="medals">'+['check','diamond','stealth','moon','mask'].map((name,i)=>icon(name,mask&(1<<i)?'':'off')).join('')+'</span>';
}
export function menu(a) {
  const {g,prefs:p,view,hasSave,guest}=a,s=g.state,id=g.id;
  const [title,person,job,brief,hint,after]=cases[id];
  const done=s[L.TOTAL]===L.SCENES;
  const hireable=company.filter((_,i)=>g.unlock(i)<=s[L.TOTAL]&&!(s[L.CREW]&(1<<i))&&g.price(i)<=s[L.BANK]).length;
  const fields=button('book','Casebook','page');
  const team=button('crew','Company'+(hireable?' · '+hireable:''),'crew');
  const sound=button('mute','',p.mute?'mute':'sound','square','aria-label="'+(p.mute?'Enable sound':'Mute sound')+'"');
  switch(view){
    case 'title':{
      if(guest)return '<div id="title"><div class="cover"></div><div class="corner">'+sound+'</div>'+
        '<div class="mast"><div class="topline eyebrow">'+mark+'A guest performance</div>'+
        '<h1><small>The Ghost</small> Light</h1>'+
        '<p class="hook">They kept one last contract under the stage. Time two bells to steal it for Rook, the voice in your ear.</p>'+
        '<div class="title-actions">'+button('start',hasSave&&g.status!==L.CLEAR?'Continue heist':'Enter the trapdoor','play','cta','autofocus')+
        button('guide','Rook’s note','help')+button('settings','Settings','settings')+'</div></div>'+
        '<div class="title-foot"><a href="../">'+icon('ticket')+' The playbill</a><a href="./">'+icon('back')+' Main game</a>'+
        '<small>Separate save · Your company is safe</small></div></div>';
      const start=hasSave?(g.status===L.CLEAR?(done?'Return to the company':'Next heist'):'Continue heist'):'Begin the heist';
      return '<div id="title"><div class="cover"></div><div class="corner">'+sound+
        button('settings','','settings','square','aria-label="Settings"')+
        '</div><div class="mast"><div class="topline eyebrow">'+mark+'A time-loop heist</div>'+
        '<h1><small>The Last</small> Understudy</h1>'+
        '<p class="hook">Each encore steals a year of every singer’s life. You have a stolen watch and as many chances as it takes.</p>'+
        '<div class="title-actions">'+button('start',start,'play','cta','autofocus')+
        (hasSave?fields:button('guide','How to play','help'))+(hasSave?team:button('settings','Settings','settings'))+
        (hasSave?button('guide','How to play','help','plain'):'')+
        '</div></div><div class="title-foot"><a href="../">'+icon('ticket')+' The playbill</a>'+
        link(coffee,'Buy Me a Coffee','coffee')+
        '<small>'+(hasSave?number(s[L.TOTAL])+' / 12 free':'An original game by nearbycoder')+'</small></div></div>';
    }
    case 'pause':
      return box(head((guest?'Guest':'Heist '+number(id+1))+' · Paused',title)+
        '<p>'+brief+'</p>'+stack(button('resume','Resume','play','cta','autofocus')+
        row(button('retry','Retry loop','retry')+button('edit','Edit takes','edit'))+
        row(button('guide','Field guide','help')+button('settings','Settings','settings'))+
        (guest?'':row(fields+team)))+row(button('home','Title screen','back','plain')+button('fresh','Restart heist','retry','plain'))+
        link(coffee,'Buy Me a Coffee','coffee')+
        small(a.storage?'Progress saved on this device.':'Storage unavailable. Keep this tab open to preserve progress.'));
    case 'loss':{
      const caught=g.status===L.CAUGHT;
      return box('<span class="stamp failure">'+(caught?'Spotted':'Time’s up')+'</span>'+
        head((guest?'Guest':'Heist '+number(id+1))+' · Take '+number(s[L.ATTEMPT]),caught?'The watch closes in.':'The clock strikes.')+
        '<p>'+(caught?(s[s[L.DANGER]]===L.SPOT?'Wait for the beam to move toward you, then dash through it.':'Break the sightline. Try a costume, a bell or a curtain recess.'):'Record a helper or change your route. Rehearsal mode gives you more time.')+'</p>'+
        stack(button('retry','Retry loop','retry','cta','autofocus')+button('edit','Scrub back or recast','edit')+
        row(button('guide','Hint','help')+button('settings','Assistance','settings'))+
        row(button('home','Title screen','back','plain')+button('fresh','Restart heist','retry','plain')))+small('Your saved shadows are still on the job.')+
        (p.captions&&a.score.said.has(9)?subtitle('Once more, from the top.'):''));
    }
    case 'win': {
      if(guest) {
        const medals=s[L.BADGES+id];
        return box(ornament()+head('Guest performance · '+clock(s[L.BEAT]+g.time),'Rook is free.')+
          '<p class="line">'+after+'</p>'+
          '<div class="callout"><strong>The gold scarf is yours.</strong><p>Wear it in either game. Change it in Settings.</p>'+
          small(['Escaped',medals&2?'Garnet':'',medals&4?'Clean':'',s[L.BEST+id]?'Best '+clock(s[L.BEST+id]):''].filter(Boolean).join(' · '))+'</div>'+
          (p.captions?subtitle('You’re clear.'):'')+
          (!(medals&2)?small('For the garnet, delay both bells long enough for a detour.'):'')+
          stack('<a href="./" class="cta" autofocus>'+icon('play')+'Main game</a>'+row(button('again','Replay','retry')+button('settings','Settings','settings')))+
          '<a class="plain" href="../">The playbill</a>');
      }
      const amount=s[L.AWARD];
      const final=id===11&&s[L.MODE]===0;
      const showNext=s[L.MODE]===0&&id!==11;
      let perk='';
      if(amount>=3){
        if(id===0)perk='<strong>Sylvie can now collect loot for you.</strong>';
        if(id===3||id===7)perk='<strong>Room for '+(id===3?'two':'three')+' recorded shadows.</strong>';
      }
      const ratings=s[L.WIN_TAKES];
      const note=s[L.MODE]?(ratings?modes[s[L.MODE]]+' seal earned'+(s[L.SAFE]?' · Personal best':''):'Practice run · turn off assistance for a seal'):
        [ratings&2?'Garnet recovered':'',ratings&4?'Clean escape':'',s[L.SAFE]?'Personal best':''].filter(Boolean).join(' · ');
      return box('<div class="liberated">'+cameo(id)+'<div><span class="stamp">Contract void</span><span class="eyebrow">'+role(id)+'</span></div></div>'+
        head('Heist '+number(id+1)+' · '+clock(s[L.BEAT]+g.time)+' · '+s[L.RECORDS]+' recording'+(s[L.RECORDS]===1?'':'s'),person+' is free.')+
        '<p class="line">'+after+'</p>'+
        '<div class="callout">'+(amount?'<h3>+'+years(amount)+' liberated</h3>':'')+perk+
        (note?small(note):'')+funds(s)+'</div>'+
        (p.captions&&!final?subtitle('You’re clear.'):'')+
        stack(button(final?'ending':showNext?'next':'book',final?'Step into morning':showNext?'Next · '+cases[id+1][0]:'Choose another heist','right','cta','autofocus')+
        row(team+button('again','Replay heist','retry'))+
        (s[L.BADGES+id]===31?button('post:'+id,'Postcard from '+person,'page'):'')+
        button('home','Title screen','','plain')));
    }
    case 'ending':
      return box('<canvas id="dawn" role="img" aria-label="The twelve performers chase the first tram across a bridge at sunrise."></canvas>'+
        head('The last bow · Dawn','No more encores.')+
        '<p class="line">The first tram of the morning passes the stage door. Twelve people are late for it.</p>'+
        '<p>In the street, Sylvie laughs. You all run for the next one. For once, the clock is allowed to keep going.</p>'+
        (p.captions?subtitle('Listen. It’s morning.'):'')+funds(s)+
        (mail(s).length===12?'<p><b>Twelve postcards.</b> You take down the old playbill. Tomorrow, there’ll be a little post office where the ticket booth used to be.</p>':
        '<p><b>Night Shift</b> and <b>Bare Hands</b> are open. Collect all five seals in a heist for a postcard from its performer.</p>')+
        stack(button('book','Open the casebook','moon','cta','autofocus')+row(team+button('home','Title screen','back')))+
        small('A game by nearbycoder · Music and voices made with OpenAI Sound')+link(source,'Source & credits','code'),'ending');
    case 'settings':
      return box(close()+head('In the wings','Settings')+
        '<section class="options">'+actions('assist',motionNames[p.assist],'Assistance')+small(assists[p.assist])+
        actions('mute',p.mute?'Muted':'On','Sound')+
        [['volume','Master'],['music','Orchestra'],['effects','Effects']].map(([k,name])=>
          '<label class="option"><span>'+name+' <small data-slider="'+k+'">'+p[k]+'%</small></span><input type="range" data-pref="'+k+'" min="0" max="100" step="5" value="'+p[k]+'"></label>').join('')+
        actions('voice',yn(p.voice),'Whispered cues')+actions('captions',yn(p.captions),'Captions')+
        actions('reduce',yn(p.reduce),'Reduced motion')+
        actions('low',p.low?'Economy · 30 fps':'Full · 60 fps','Performance')+
        actions('contrast',yn(p.contrast),'High contrast')+
        (p.keepsake?actions('brocade',yn(p.brocade),'Gold scarf'):'')+
        (document.fullscreenEnabled?actions('full',document.fullscreenElement?'Exit':'Enter','Full screen'):'')+
        '</section>'+row(button('back','Done','check','cta','autofocus'))+
        small('Assistance preserves rescues, years and unlocks. Standard rules are required for records and seals.'));
    case 'guide':{
      const route=s[L.MODE]===1?hint.replace(/\bleft\b|\bright\b/g,d=>d==='left'?'right':'left'):hint;
      const goal=hasSave||guest?'<details'+(a.previous==='loss'?' open':'')+'><summary>Route hint · '+title+'</summary><p>'+route+'</p></details>':'';
      const item=(ico,name,text)=>'<section><h3>'+icon(ico)+name+'</h3><p>'+text+'</p></section>';
      return box(close()+head('The lookout’s notes',guest?'The Ghost Light':'Field guide')+
        (guest?'<p>'+brief+' Your campaign has a separate save. A clean getaway and a garnet earn two extra seals.</p>'+goal:'')+
        '<div class="guide">'+
        item('left','Move and hide','Use A / D, the arrows or the left stick. Hold C or the left trigger to sneak. Use a curtain to hide. Walk out to leave.')+
        item('use','Steal and escape','Space, E or pad A uses a prop. W / S also take stairs and lifts. Steal the sealed paper, then use EXIT. A red garnet is worth one extra year.')+
        item('record','Record a shadow','All movement is recorded. R or pad Y saves it and restarts the clock. Each shadow repeats its actions and stays where it stopped. Wait with H or the clock.')+
        item('dash','Beat the watch','Shift or pad X dashes. The light fills your exposure meter. A bell pulls a guard away. A gold costume fools lamps and guards until it wears off or you dash.')+
        item('edit','Change a take','F or the left bumper opens the editor. Choose a time to resume from, cast up to it, trim a shadow or remove one. T or pad B restarts this loop. Pause with Esc or Start.')+
        item('mask','Mouse and touch','Tap a destination or a prop on your floor. The thief walks there and uses it. Hold a direction to steer. Tap a switch to stop on it. Use the buttons for everything else.')+
        '</div>'+(guest?'':goal)+small('Navigate menus with arrows and Enter, Tab, or the D-pad and A. Back with Esc or B.')+
        button('back','Got it','check','cta','autofocus'),'wide');
    }
    case 'crew':{
      const choices=company.map(([name,skill,detail],i)=>{
        const min=g.unlock(i),price=g.price(i),flag=1<<i;
        const have=s[L.CREW]&flag,active=have&&!(s[L.TOGGLES]&flag),locked=s[L.TOTAL]<min;
        const label=locked?'After '+number(min):have?active?'On duty':'Resting':price+' years';
        return button('hire:'+i,'<span class="sitter">'+portrait(i)+'<span><b>'+name+'</b>'+skill+'</span></span>'+
          '<small>'+detail+'</small><span class="rate">'+icon(locked?'lock':active?'check':have?'plus':'watch')+label+'</span>','','hire '+(active?'working':''),
          locked||(!have&&s[L.BANK]<price)?'disabled':(have?'aria-pressed="'+!!active+'"':''));
      }).join('');
      return box(close()+head('Backstage','Your company')+funds(s)+
        small('Spend years to hire permanent help. Select a member to rest them or put them back on duty next loop.')+
        '<div class="grid">'+choices+'</div>'+
        small('Earn three years per first escape and one per new garnet or challenge seal. Bare Hands runs without crew perks.')+
        button('back','Done','check','cta','autofocus'),'wide roster');
    }
    case 'book':{
      const medals=['Cleared','Garnet','Clean','Night Shift','Bare Hands'];
      const selected=done?a.mode:0;
      const cards=mail(s);
      const choices=cases.slice(0,L.SCENES).map(([name,person],i)=>{
        const locked=i>s[L.TOTAL],flags=s[L.BADGES+i],best=s[[L.BEST,L.NIGHT_BEST,L.BARE_BEST][selected]+i];
        return button('case:'+i,'<span>'+number(i+1)+' · '+(locked?'Locked':person)+(locked?icon('lock'):'')+'</span>'+
          (flags?cameo(i,'register'):'')+
          '<strong>'+name+'</strong>'+(locked?small('Free '+cases[i-1][1]):labels(flags)+(best?'<small>Best '+clock(best)+'</small>':'')),'','case '+(i===id?'chosen':''),
          locked?'disabled':'aria-description="'+(flags?medals.filter((_,m)=>flags&(1<<m)).join(', '):'Ready')+'"');
      }).join('');
      const earned=s.slice(L.BADGES,L.BADGES+L.SCENES).reduce((n,f)=>n+medals.filter((_,i)=>f&(1<<i)).length,0);
      return box(close()+head('The house register','Casebook')+
        (cards.length?row(funds(s)+button('post:'+cards[0],'Postcards · '+cards.length+' / 12','page','plain')):funds(s))+
        (done?tabs('mode',modes.slice(0,L.GUEST),selected):'')+small(conditions[selected])+
        '<div class="grid">'+choices+'</div>'+
        small(earned+' / 60 seals · Escaped, Garnet, Clean, Night Shift, Bare Hands. Finish without assistance or exposure above 68% for Clean.')+
        (done?(cards.length===12?'':small('A performer sends a postcard when you collect all five seals for their heist.')):
          small('Finish the last bow to unlock two challenge productions.'))+
        row(button('back','Back','back','cta','autofocus')+(done?button('ending','Epilogue','moon'):'')),'wide');
    }
    case 'post':{
      const i=a.letter,cards=mail(s),n=cards.indexOf(i);
      const [place,text]=post[i];
      const turn=(dir,name,glyph)=>button('post:'+cards[(n+cards.length+dir)%cards.length],name,glyph,'outline','data-turn="'+dir+'"');
      return box(close()+'<span class="eyebrow">Postcards · '+number(n+1)+' / '+number(cards.length)+'</span>'+
        '<article class="letter" aria-live="polite"><div class="postmark"><span>Opera<br>district</span>'+cameo(i)+'</div>'+
        '<h2>'+place+'</h2><p>'+text+'</p><p class="sign">— '+cases[i][1]+'</p></article>'+
        row((cards.length>1?turn(-1,'Previous','left'):'')+button('back','Back','','cta','autofocus')+
          (cards.length>1?turn(1,'Next','right'):'')),'correspondence');
    }
    case 'reset':
      return box(head('Start over','Restart this heist?')+
        '<p>Erase the takes and reset the timer for '+title+'. Your personal bests, seals, rescues and company stay with you.</p>'+
        row(button('back','Keep takes','back','cta','autofocus')+button('again','Restart heist','retry')));
    case 'confirm':
      return box(head('Change of plans','Leave this heist?')+
        '<p>Your recorded takes in this room will be lost. Your company, years and rescues stay with you.</p>'+
        row(button('back','Keep takes','back','cta','autofocus')+button('change','Start new heist','right')));
    case 'edit': {
      const i=a.track,live=i<0;
      const at=a.cursor,limit=live?g.time:s[L.LENGTHS+i];
      let bar='';
      if(live){
        const add=g.count<s[L.CAPACITY];
        bar=button('cut','Resume here','play','cta','data-needs="cut"')+
          (add?button('cast','Record to here','record','outline','data-needs="cast"'):'')+
          Array.from({length:g.count},(_,j)=>button('replace:'+j,'Replace '+(j+1),'retry','outline','data-needs="cast"')).join('');
      }else{
        bar=button('trim','Trim at cursor','edit','cta','data-needs="trim"')+button('remove','Remove shadow','close');
      }
      return '<section class="editor"><div class="top"><span class="eyebrow">Cutting room</span>'+
        tabs('track',['You',...Array.from({length:g.count},(_,j)=>'Take '+(j+1))],i+1)+
        '<time id="cursor">'+secs(at)+' s</time>'+button('back','','close','square','aria-label="Close editor"')+'</div>'+
        '<input aria-label="Scrub recording" type="range" id="scrubber" min="0" max="'+limit+'" value="'+at+'" step="1" autofocus>'+
        '<p class="sub">'+(live?'Resume rewinds this run. Recording or replacing a take restarts the loop at the chosen cut.':'This shadow stays on its last frame. Trimming or removing it restarts the loop.')+'</p>'+
        row(bar)+'</section>';
    }
    default:return '';
  }
}
