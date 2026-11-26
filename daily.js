/* daily.js - daily assistant layer for Signal Board.
   Loaded before the main inline script. Uses its globals (T, C, find, cat, parseQ, uid, esc, od, addD, save, commit, draw, V)
   lazily at call time only. Data lives in D and is saved inside the board payload under "daily". */
(function(){
'use strict';
var KEYK='sb-ai-key',MODK='sb-ai-model',CHATK='sb-ai-chat',LANGK='sb-lang';
var D={habits:[],hlog:{},reminders:[],notes:[],log:[],fired:{}};
var LANG='en';try{LANG=localStorage.getItem(LANGK)==='ar'?'ar':'en'}catch(e){}
var S={sub:'notes',tag:'all',hand:'',chat:[],busy:false,err:'',msg:''};
var KEEP={};

/* ---------- i18n ---------- */
var I={en:{
nav_day:'Today',nav_tasks:'Tasks',nav_notes:'Notes',nav_ai:'Assistant',nav_more:'More',
gm:'Good morning',ga:'Good afternoon',ge:'Good evening',
cap_ph:'Add a task, note or log entry',k_task:'Task',k_note:'Note',k_log:'Log',
cap_hint:'Tasks accept the usual shortcuts (fri, p1, #cat). With no date, a task is set for today.',
rem:'Reminders',rem_ph:'Remind me to...',add:'Add',rem_none:'No reminders for today.',snooze:'+10 min',late:'Late',
tt:"Today's tasks",tt_none:'Nothing due today.',hab:'Habits',hab_none:'No habits yet. Add some in More.',streak:'d streak',
notes:'Notes',wlog:'Work log',all:'All',work:'Work',personal:'Personal',pin:'Pin',unpin:'Unpin',to_task:'Make task',
note_ph:'Write a note...',log_ph:'What did you just do?',no_notes:'No notes yet.',no_log:'No log entries yet.',
hand_gen:"Generate today's handover",copy:'Copy',copied:'Copied',
h_title:'Daily handover',h_done:'Done today',h_logged:'Work log',h_prog:'In progress',h_blk:'Blocked',h_over:'Overdue',h_tmrw:'Due tomorrow',h_rem:'Open reminders today',
ai_ph:'Ask, or tell me what to do...',send:'Send',clear:'Clear chat',thinking:'Thinking...',
ai_nokey:'Add your Anthropic API key in More > Assistant first.',ai_empty:'Ask me to plan your day, add tasks, set reminders, log work or draft a handover.',
chip1:'Plan my day',chip2:"What's overdue?",chip3:"Draft today's handover",chip4:'Prioritise my open tasks',
tool_add_task:'Task added',tool_complete_task:'Task completed',tool_add_reminder:'Reminder set',tool_add_note:'Note saved',tool_log_work:'Logged',
m_lang:'Language',m_notif:'Notifications',notif_btn:'Enable notifications',notif_note:'Reminders alert you while the app is open or was used recently. They cannot wake a fully closed app.',
st_granted:'On',st_denied:'Blocked in browser settings',st_default:'Not enabled',st_none:'Not supported here',
m_ai:'Assistant',ai_key:'Anthropic API key',ai_model:'Model',save:'Save',saved:'Saved',ai_privacy:'The key stays on this device. Your tasks, notes and log are sent to Anthropic when you chat.',
m_hab:'Manage habits',hab_name:'Habit name',hab_time:'Time (optional)',del:'Delete',m_more:'Other screens',open_report:'Report',open_set:'Customize board',
rtl_note:'Task list, Report and Customize screens are still English.',done_lbl:'Done',dismiss:'Dismiss'
},ar:{
nav_day:'اليوم',nav_tasks:'المهام',nav_notes:'ملاحظات',nav_ai:'المساعد',nav_more:'المزيد',
gm:'صباح الخير',ga:'مساء الخير',ge:'مساء الخير',
cap_ph:'أضف مهمة أو ملاحظة أو سجل عمل',k_task:'مهمة',k_note:'ملاحظة',k_log:'سجل',
cap_hint:'المهام تقبل الاختصارات المعتادة (fri، p1، #cat). بدون تاريخ تُضاف مهمة لليوم.',
rem:'التذكيرات',rem_ph:'ذكّرني بـ...',add:'إضافة',rem_none:'لا توجد تذكيرات لليوم.',snooze:'+١٠ دقائق',late:'متأخر',
tt:'مهام اليوم',tt_none:'لا شيء مستحق اليوم.',hab:'العادات',hab_none:'لا توجد عادات بعد. أضفها من المزيد.',streak:'يوم متتالٍ',
notes:'ملاحظات',wlog:'سجل العمل',all:'الكل',work:'عمل',personal:'شخصي',pin:'تثبيت',unpin:'إلغاء التثبيت',to_task:'حوّل لمهمة',
note_ph:'اكتب ملاحظة...',log_ph:'ماذا أنجزت للتو؟',no_notes:'لا توجد ملاحظات بعد.',no_log:'لا توجد سجلات بعد.',
hand_gen:'إنشاء تسليم اليوم',copy:'نسخ',copied:'تم النسخ',
h_title:'تسليم اليوم',h_done:'أُنجز اليوم',h_logged:'سجل العمل',h_prog:'قيد التنفيذ',h_blk:'معطّل',h_over:'متأخر',h_tmrw:'مستحق غداً',h_rem:'تذكيرات اليوم المفتوحة',
ai_ph:'اسأل، أو قل لي ماذا أفعل...',send:'إرسال',clear:'مسح المحادثة',thinking:'جارٍ التفكير...',
ai_nokey:'أضف مفتاح Anthropic API من المزيد > المساعد أولاً.',ai_empty:'اطلب مني تخطيط يومك، إضافة مهام، ضبط تذكيرات، تسجيل عمل أو صياغة تسليم.',
chip1:'خطّط يومي',chip2:'ما المتأخر؟',chip3:'اكتب تسليم اليوم',chip4:'رتّب أولويات مهامي المفتوحة',
tool_add_task:'تمت إضافة مهمة',tool_complete_task:'تم إكمال مهمة',tool_add_reminder:'تم ضبط تذكير',tool_add_note:'تم حفظ ملاحظة',tool_log_work:'تم التسجيل',
m_lang:'اللغة',m_notif:'الإشعارات',notif_btn:'تفعيل الإشعارات',notif_note:'التذكيرات تنبّهك أثناء فتح التطبيق أو استخدامه مؤخراً. لا يمكنها تشغيل تطبيق مغلق تماماً.',
st_granted:'مفعّلة',st_denied:'محظورة من إعدادات المتصفح',st_default:'غير مفعّلة',st_none:'غير مدعومة هنا',
m_ai:'المساعد',ai_key:'مفتاح Anthropic API',ai_model:'النموذج',save:'حفظ',saved:'تم الحفظ',ai_privacy:'يبقى المفتاح على هذا الجهاز. مهامك وملاحظاتك وسجلك تُرسل إلى Anthropic عند المحادثة.',
m_hab:'إدارة العادات',hab_name:'اسم العادة',hab_time:'الوقت (اختياري)',del:'حذف',m_more:'شاشات أخرى',open_report:'التقرير',open_set:'تخصيص اللوحة',
rtl_note:'شاشات قائمة المهام والتقرير والتخصيص ما زالت بالإنجليزية.',done_lbl:'تم',dismiss:'إغلاق'
}};
function t(k){return (I[LANG]&&I[LANG][k])||I.en[k]||k}
function loc(){return LANG==='ar'?'ar-EG':'en-GB'}
function applyLang(){document.documentElement.lang=LANG;document.documentElement.dir=LANG==='ar'?'rtl':'ltr'}
applyLang();

/* ---------- helpers ---------- */
function p2(n){return String(n).padStart(2,'0')}
function today(){var d=new Date();return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())}
function nowHM(){var d=new Date();return p2(d.getHours())+':'+p2(d.getMinutes())}
function lastSt(){return C.sts[C.sts.length-1].id}
function arr(x){return Array.isArray(x)?x:[]}
function trunc(s,n){s=String(s==null?'':s).replace(/\s+/g,' ').trim();return s.length>n?s.slice(0,n-1)+'…':s}
function fmtDate(d){return new Date(d+'T00:00:00').toLocaleDateString(loc(),{weekday:'long',day:'numeric',month:'long'})}
function fmtAt(iso){try{return new Date(iso).toLocaleString(loc(),{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}catch(e){return ''}}
function fmtT(iso){try{return new Date(iso).toLocaleTimeString(loc(),{hour:'2-digit',minute:'2-digit'})}catch(e){return ''}}
function isoDay(iso){var d=new Date(iso);return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())}
function hDone(h,day){return arr(D.hlog[day]).indexOf(h.id)>=0}
function streak(h){var d=today(),n=0;if(!hDone(h,d))d=addD(d,-1);while(hDone(h,d)&&n<3650){n++;d=addD(d,-1)}return n}
function lsGet(k){try{return localStorage.getItem(k)||''}catch(e){return ''}}
function lsSet(k,v){try{localStorage.setItem(k,v);return true}catch(e){return false}}
function setDone(tk,on){tk.st=on?lastSt():C.sts[0].id;tk.da=on?today():''}

/* ---------- persistence hooks ---------- */
function load(x){x=x&&typeof x==='object'?x:{};
D.habits=arr(x.habits).filter(function(h){return h&&h.id&&h.n});
D.hlog=x.hlog&&typeof x.hlog==='object'?x.hlog:{};
D.reminders=arr(x.reminders).filter(function(r){return r&&r.id});
D.notes=arr(x.notes).filter(function(n){return n&&n.id});
D.log=arr(x.log).filter(function(n){return n&&n.id});
D.fired=x.fired&&typeof x.fired==='object'?x.fired:{}}
function data(){return D}

/* ---------- capture ---------- */
function capture(kind,raw){raw=String(raw||'').trim();if(!raw)return false;
if(kind==='task'){var tk=parseQ(raw);if(!tk.t)return false;if(!tk.due)tk.due=today();tk.id=uid();T.unshift(tk)}
else if(kind==='note'){D.notes.unshift({id:uid('n'),txt:raw,at:new Date().toISOString(),tag:'work',pin:false})}
else{D.log.unshift({id:uid('l'),txt:raw,at:new Date().toISOString()})}
return true}

/* ---------- Today view ---------- */
function todayTasks(){var d=today(),ls=lastSt();
var l=T.filter(function(x){return x.st===ls?x.da===d:((x.due&&x.due<=d)||x.st==='progress')});
var pr={High:0,Medium:1,Low:2};
return l.sort(function(a,b){var ad=a.st===ls,bd=b.st===ls;if(ad!==bd)return ad?1:-1;var ao=a.due&&a.due<d?0:1,bo=b.due&&b.due<d?0:1;if(ao!==bo)return ao-bo;return (pr[a.pri]!=null?pr[a.pri]:3)-(pr[b.pri]!=null?pr[b.pri]:3)})}
function taskRow(x){var c=cat(x.cat),d=today(),dn=x.st===lastSt(),lateT=x.due&&x.due<d&&!dn;
return '<div class="dl-row"><input type="checkbox" data-d="tchk" data-id="'+esc(x.id)+'" '+(dn?'checked':'')+'><div class="dl-main"><div class="'+(dn?'dl-done':'')+'">'+esc(x.t)+'</div><div class="mut dl-meta"><span class="dot" style="background:'+c.c+'"></span>'+esc(c.n)+(x.pri==='High'?' <b style="color:var(--text-warning)">!</b>':'')+(lateT?' <span style="color:var(--text-danger)">'+t('late')+'</span>':'')+'</div></div></div>'}
function remList(){var d=today();return D.reminders.filter(function(r){return r.date===d||(r.date<d&&!r.done)}).sort(function(a,b){return (a.date+(a.time||'')).localeCompare(b.date+(b.time||''))})}
function remRow(r){var late=!r.done&&(r.date<today()||(r.date===today()&&(r.time||'00:00')<nowHM()));
return '<div class="dl-row"><input type="checkbox" data-d="rchk" data-id="'+esc(r.id)+'" '+(r.done?'checked':'')+'><div class="dl-main"><div class="'+(r.done?'dl-done':'')+'">'+esc(r.text)+'</div><div class="mut dl-meta">'+(r.time?esc(r.time):'')+(r.date<today()?' '+esc(r.date):'')+(late?' <span style="color:var(--text-danger)">'+t('late')+'</span>':'')+'</div></div>'+(r.done?'':'<button class="xs" data-d="rsnz" data-id="'+esc(r.id)+'">'+t('snooze')+'</button>')+'<button class="xs" data-d="rdel" data-id="'+esc(r.id)+'" aria-label="'+t('del')+'">x</button></div>'}
function dayV(){var d=today(),h=new Date().getHours(),g=h<12?'gm':h<18?'ga':'ge',tl=todayTasks(),rl=remList(),d0=D.habits.filter(function(x){return hDone(x,d)}).length;
return '<div class="dl"><div class="dl-hi">'+t(g)+'</div><div class="mut" style="margin-bottom:10px">'+esc(fmtDate(d))+'</div>'
+'<input id="dl-cap" data-keep="1" type="text" placeholder="'+esc(t('cap_ph'))+'" autocomplete="off" style="width:100%"><div class="dl-btns"><button data-d="cap" data-k="task">'+t('k_task')+'</button><button data-d="cap" data-k="note">'+t('k_note')+'</button><button data-d="cap" data-k="log">'+t('k_log')+'</button></div><p class="hint">'+esc(t('cap_hint'))+'</p>'
+'<h3>'+t('rem')+'</h3><div class="card dl-card">'+(rl.length?rl.map(remRow).join(''):'<p class="mut dl-empty">'+t('rem_none')+'</p>')+'<div class="dl-add"><input id="dl-rt" data-keep="1" type="text" placeholder="'+esc(t('rem_ph'))+'" style="flex:1;min-width:0"><input id="dl-rh" data-keep="1" type="time" aria-label="time"><button data-d="radd">'+t('add')+'</button></div></div>'
+'<h3>'+t('tt')+' <span class="mut">'+tl.filter(function(x){return x.st!==lastSt()}).length+'</span></h3><div class="card dl-card">'+(tl.length?tl.map(taskRow).join(''):'<p class="mut dl-empty">'+t('tt_none')+'</p>')+'</div>'
+'<h3>'+t('hab')+' <span class="mut">'+(D.habits.length?d0+'/'+D.habits.length:'')+'</span></h3><div class="card dl-card">'+(D.habits.length?D.habits.map(function(x){var s=streak(x);return '<div class="dl-row"><input type="checkbox" data-d="hchk" data-id="'+esc(x.id)+'" '+(hDone(x,d)?'checked':'')+'><div class="dl-main"><div class="'+(hDone(x,d)?'dl-done':'')+'">'+esc(x.n)+'</div><div class="mut dl-meta">'+(x.time?esc(x.time)+' ':'')+(s?'🔥 '+s+' '+t('streak'):'')+'</div></div></div>'}).join(''):'<p class="mut dl-empty">'+t('hab_none')+'</p>')+'</div></div>'}

/* ---------- Notes / Work log / Handover ---------- */
function handover(){var d=today(),ls=lastSt(),L=[];
var done=T.concat(typeof ARCH!=='undefined'?ARCH:[]).filter(function(x){return x.da===d&&(x.st===ls)});
var logs=D.log.filter(function(x){return isoDay(x.at)===d}).slice().reverse();
var prog=T.filter(function(x){return x.st==='progress'}),blk=T.filter(function(x){return x.st==='blocked'});
var over=T.filter(function(x){return x.st!==ls&&x.due&&x.due<d}),tm=T.filter(function(x){return x.st!==ls&&x.due===addD(d,1)});
var rems=D.reminders.filter(function(r){return !r.done&&r.date<=d});
function line(x){return '- '+x.t+(x.ref?' ['+x.ref+']':'')+(x.own?' @'+x.own:'')+(x.due&&x.st!==ls?' ('+x.due+')':'')}
function sec(title,items,fn){if(!items.length)return;L.push('');L.push(title+' ('+items.length+')');items.forEach(function(x){L.push(fn?fn(x):line(x))})}
L.push(t('h_title')+' - '+d);
sec(t('h_done'),done);
sec(t('h_logged'),logs,function(x){return '- '+fmtT(x.at)+' '+x.txt});
sec(t('h_prog'),prog);sec(t('h_blk'),blk);sec(t('h_over'),over);sec(t('h_tmrw'),tm);
sec(t('h_rem'),rems,function(r){return '- '+(r.time||'')+' '+r.text});
if(L.length===1)L.push('-');
return L.join('\n')}
function notesV(){var sub=S.sub,body='';
if(sub==='notes'){var l=D.notes.filter(function(n){return S.tag==='all'||n.tag===S.tag}).slice().sort(function(a,b){return (b.pin?1:0)-(a.pin?1:0)});
body='<textarea id="dl-n" data-keep="1" rows="3" placeholder="'+esc(t('note_ph'))+'" style="width:100%"></textarea><div class="dl-btns"><button data-d="nadd" data-k="work">'+t('work')+' +</button><button data-d="nadd" data-k="personal">'+t('personal')+' +</button></div>'
+'<div class="chips">'+[['all','all'],['work','work'],['personal','personal']].map(function(a){return '<button class="chip '+(S.tag===a[0]?'on':'')+'" data-d="ntag" data-id="'+a[0]+'">'+t(a[1])+'</button>'}).join('')+'</div>'
+(l.length?l.map(function(n){return '<div class="card dl-card dl-note"><div style="white-space:pre-wrap;overflow-wrap:anywhere">'+esc(n.txt)+'</div><div class="mut dl-meta">'+esc(fmtAt(n.at))+' · '+t(n.tag==='personal'?'personal':'work')+'</div><div class="dl-btns" style="margin:6px 0 0"><button class="xs" data-d="npin" data-id="'+esc(n.id)+'">'+(n.pin?'📌 '+t('unpin'):t('pin'))+'</button><button class="xs" data-d="n2t" data-id="'+esc(n.id)+'">'+t('to_task')+'</button><button class="xs" data-d="ndel" data-id="'+esc(n.id)+'">'+t('del')+'</button></div></div>'}).join(''):'<p class="mut">'+t('no_notes')+'</p>')}
else{var byDay={},days=[];D.log.forEach(function(x){var k=isoDay(x.at);if(!byDay[k]){byDay[k]=[];days.push(k)}byDay[k].push(x)});
body='<input id="dl-l" data-keep="1" type="text" placeholder="'+esc(t('log_ph'))+'" style="width:100%" autocomplete="off"><div class="dl-btns"><button data-d="ladd">'+t('add')+'</button><button data-d="hgen">'+t('hand_gen')+'</button></div>'
+(S.hand?'<div class="card" style="padding:10px 12px;margin:10px 0"><pre id="dl-h" style="margin:0">'+esc(S.hand)+'</pre><div class="dl-btns" style="margin:8px 0 0"><button class="xs" data-d="hcopy">'+t('copy')+'</button><span class="mut" id="dl-hm">'+esc(S.msg)+'</span></div></div>':'')
+(days.length?days.slice(0,30).map(function(k){return '<h3>'+esc(fmtDate(k))+'</h3><div class="card dl-card">'+byDay[k].map(function(x){return '<div class="dl-row"><span class="mut" style="min-width:48px">'+esc(fmtT(x.at))+'</span><div class="dl-main" style="overflow-wrap:anywhere">'+esc(x.txt)+'</div><button class="xs" data-d="ldel" data-id="'+esc(x.id)+'">x</button></div>'}).join('')+'</div>'}).join(''):'<p class="mut">'+t('no_log')+'</p>')}
return '<div class="dl"><div class="seg">'+[['notes','notes'],['log','wlog']].map(function(a){return '<button class="'+(sub===a[0]?'on':'')+'" data-d="sub" data-id="'+a[0]+'">'+t(a[1])+'</button>'}).join('')+'</div>'+body+'</div>'}

/* ---------- Assistant ---------- */
function getKey(){return lsGet(KEYK)}
function getModel(){return lsGet(MODK)||'claude-sonnet-5-5'}
function loadChat(){try{var c=JSON.parse(lsGet(CHATK)||'[]');if(Array.isArray(c))S.chat=c}catch(e){}}
function persistChat(){var c=S.chat.slice(-30);while(c.length&&!(c[0].role==='user'&&typeof c[0].content==='string'))c.shift();S.chat=c;lsSet(CHATK,JSON.stringify(c))}
function ctxText(){var d=today(),ls=lastSt(),op=T.filter(function(x){return x.st!==ls}).slice(0,60);
var s='OPEN TASKS ('+op.length+'):\n'+(op.map(function(x){return '- ['+x.id+'] '+trunc(x.t,120)+' | '+cat(x.cat).n+' | '+x.st+(x.pri?' | '+x.pri:'')+(x.due?' | due '+x.due:'')+(x.own?' | @'+x.own:'')}).join('\n')||'(none)');
s+='\n\nDONE TODAY:\n'+(T.filter(function(x){return x.st===ls&&x.da===d}).map(function(x){return '- '+trunc(x.t,120)}).join('\n')||'(none)');
s+='\n\nHABITS TODAY:\n'+(D.habits.map(function(h){return '- '+h.n+(h.time?' ('+h.time+')':'')+': '+(hDone(h,d)?'done':'not done')+', streak '+streak(h)}).join('\n')||'(none)');
s+='\n\nREMINDERS (today and earlier undone):\n'+(remList().map(function(r){return '- ['+r.id+'] '+r.date+' '+(r.time||'')+' '+trunc(r.text,100)+(r.done?' (done)':'')}).join('\n')||'(none)');
s+='\n\nWORK LOG TODAY:\n'+(D.log.filter(function(x){return isoDay(x.at)===d}).map(function(x){return '- '+fmtT(x.at)+' '+trunc(x.txt,160)}).join('\n')||'(none)');
s+='\n\nRECENT NOTES:\n'+(D.notes.slice(0,8).map(function(n){return '- ('+n.tag+') '+trunc(n.txt,160)}).join('\n')||'(none)');
return s}
function sysText(){var n=new Date();
return 'You are a concise personal daily assistant inside the user\'s own task app, used on a phone. Today is '+today()+' ('+n.toLocaleDateString('en-GB',{weekday:'long'})+'), local time '+nowHM()+'. '
+'Reply in the language the user writes in (Arabic or English). Keep replies short and easy to scan on a small screen. '
+'You can change app data only through the provided tools. Use a tool when the user asks for it or clearly agrees to a suggestion; otherwise suggest first. '
+'Use only facts from the data below. If something is not in the data, say so instead of guessing. Dates are YYYY-MM-DD, times are HH:MM (24h).\n\n'+ctxText()}
function tools(){var names=C.cats.map(function(c){return c.n});return [
{name:'add_task',description:'Add a task to the board.',input_schema:{type:'object',properties:{title:{type:'string'},category:{type:'string',enum:names},due:{type:'string',description:'YYYY-MM-DD'},priority:{type:'string',enum:C.pris},note:{type:'string'}},required:['title']}},
{name:'complete_task',description:'Mark an open task as done, by its id from the data.',input_schema:{type:'object',properties:{id:{type:'string'}},required:['id']}},
{name:'add_reminder',description:'Set a reminder.',input_schema:{type:'object',properties:{text:{type:'string'},date:{type:'string',description:'YYYY-MM-DD'},time:{type:'string',description:'HH:MM 24h'}},required:['text','date','time']}},
{name:'add_note',description:'Save a note.',input_schema:{type:'object',properties:{text:{type:'string'},tag:{type:'string',enum:['work','personal']}},required:['text']}},
{name:'log_work',description:'Add an entry to the work log with the current time.',input_schema:{type:'object',properties:{text:{type:'string'}},required:['text']}}]}
var DRE=/^\d{4}-\d{2}-\d{2}$/,TRE=/^([01]\d|2[0-3]):[0-5]\d$/;
function runTool(name,a){a=a||{};try{
if(name==='add_task'){if(!a.title)return 'Error: title required';var c=C.cats.find(function(k){return k.n.toLowerCase()===String(a.category||'').toLowerCase()})||C.cats[0];
var tk=norm({id:uid(),t:String(a.title),cat:c.id,st:C.sts[0].id,pri:C.pris.indexOf(a.priority)>=0?a.priority:'',due:DRE.test(a.due||'')?a.due:'',note:a.note?String(a.note):''});T.unshift(tk);return 'OK task added, category '+c.n+', id '+tk.id}
if(name==='complete_task'){var x=find(String(a.id));if(!x)return 'Error: no task with that id';setDone(x,true);return 'OK completed: '+x.t}
if(name==='add_reminder'){if(!a.text||!DRE.test(a.date||'')||!TRE.test(a.time||''))return 'Error: need text, date YYYY-MM-DD and time HH:MM';D.reminders.push({id:uid('r'),text:String(a.text),date:a.date,time:a.time,done:false,fired:false});return 'OK reminder set for '+a.date+' '+a.time}
if(name==='add_note'){if(!a.text)return 'Error: text required';D.notes.unshift({id:uid('n'),txt:String(a.text),at:new Date().toISOString(),tag:a.tag==='personal'?'personal':'work',pin:false});return 'OK note saved'}
if(name==='log_work'){if(!a.text)return 'Error: text required';D.log.unshift({id:uid('l'),txt:String(a.text),at:new Date().toISOString()});return 'OK logged'}
return 'Error: unknown tool'}catch(e){return 'Error: '+e.message}}
function aiSend(text){text=String(text||'').trim();if(!text||S.busy)return Promise.resolve();
var key=getKey();if(!key){S.err=t('ai_nokey');draw();return Promise.resolve()}
S.chat.push({role:'user',content:text});S.busy=true;S.err='';draw();
return (async function(){try{
for(var i=0;i<5;i++){
var res=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'content-type':'application/json','x-api-key':key,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},body:JSON.stringify({model:getModel(),max_tokens:1024,system:sysText(),tools:tools(),messages:S.chat})});
var j=await res.json().catch(function(){return {}});
if(!res.ok)throw new Error((j.error&&j.error.message)||('HTTP '+res.status));
S.chat.push({role:'assistant',content:j.content||[]});
if(j.stop_reason!=='tool_use')break;
var rs=(j.content||[]).filter(function(b){return b.type==='tool_use'}).map(function(b){return {type:'tool_result',tool_use_id:b.id,content:runTool(b.name,b.input)}});
S.chat.push({role:'user',content:rs});save()}
}catch(e){S.err=String(e&&e.message||e)}
S.busy=false;save();persistChat();draw()})()}
function aiV(){var m=S.chat.map(function(x){
if(x.role==='user'&&typeof x.content==='string')return '<div class="dl-b dl-u">'+esc(x.content)+'</div>';
if(x.role==='assistant'&&Array.isArray(x.content))return x.content.map(function(b){if(b.type==='text'&&b.text)return '<div class="dl-b dl-a">'+esc(b.text)+'</div>';if(b.type==='tool_use')return '<div class="dl-tool">✓ '+esc(t('tool_'+b.name))+': '+esc(trunc(b.input&&(b.input.title||b.input.text||b.input.id)||'',60))+'</div>';return ''}).join('');
return ''}).join('');
return '<div class="dl dl-chat">'+(m||'<p class="mut">'+t('ai_empty')+'</p>')+(S.busy?'<div class="mut">'+t('thinking')+'</div>':'')+(S.err?'<div class="dl-err">'+esc(S.err)+'</div>':'')
+(S.chat.length?'':'<div class="chips">'+[1,2,3,4].map(function(i){return '<button class="chip" data-d="chip" data-id="'+i+'">'+t('chip'+i)+'</button>'}).join('')+'</div>')
+'<div class="dl-compose"><textarea id="dl-ai" data-keep="1" rows="2" placeholder="'+esc(t('ai_ph'))+'"></textarea><div class="dl-btns" style="margin:6px 0 0"><button data-d="aisend" '+(S.busy?'disabled':'')+'>'+t('send')+'</button>'+(S.chat.length?'<button class="xs" data-d="aiclear">'+t('clear')+'</button>':'')+'</div></div></div>'}

/* ---------- More ---------- */
function notifState(){return 'Notification' in window?Notification.permission:'none'}
function moreV(){var ns=notifState();
return '<div class="dl"><h3>'+t('m_lang')+'</h3><div class="card dl-card"><div class="dl-btns" style="margin:0"><button class="'+(LANG==='en'?'on sm':'')+'" data-d="setlang" data-id="en">English</button><button class="'+(LANG==='ar'?'on sm':'')+'" data-d="setlang" data-id="ar">العربية</button></div><p class="hint">'+esc(t('rtl_note'))+'</p></div>'
+'<h3>'+t('m_notif')+'</h3><div class="card dl-card"><div class="dl-row"><div class="dl-main">'+esc(t('st_'+ns))+'</div>'+(ns==='default'?'<button data-d="notif">'+t('notif_btn')+'</button>':'')+'</div><p class="hint">'+esc(t('notif_note'))+'</p></div>'
+'<h3>'+t('m_ai')+'</h3><div class="card dl-card"><label class="mut">'+t('ai_key')+'</label><input id="dl-key" type="password" autocomplete="off" placeholder="sk-ant-..." value="'+esc(getKey())+'" style="width:100%"><label class="mut">'+t('ai_model')+'</label><select id="dl-mod" style="width:100%">'+['claude-sonnet-5-5','claude-haiku-5-5'].map(function(m){return '<option '+(getModel()===m?'selected':'')+'>'+m+'</option>'}).join('')+'</select><div class="dl-btns"><button data-d="aikey">'+t('save')+'</button><span class="mut" id="dl-km">'+esc(S.msg)+'</span></div><p class="hint">'+esc(t('ai_privacy'))+'</p></div>'
+'<h3>'+t('m_hab')+'</h3><div class="card dl-card">'+D.habits.map(function(h){return '<div class="dl-row"><div class="dl-main">'+esc(h.n)+(h.time?' <span class="mut">'+esc(h.time)+'</span>':'')+'</div><button class="xs" data-d="hdel" data-id="'+esc(h.id)+'">'+t('del')+'</button></div>'}).join('')+'<div class="dl-add"><input id="dl-hn" data-keep="1" type="text" placeholder="'+esc(t('hab_name'))+'" style="flex:1;min-width:0"><input id="dl-ht" data-keep="1" type="time" aria-label="'+esc(t('hab_time'))+'"><button data-d="hadd">'+t('add')+'</button></div></div>'
+'<h3>'+t('m_more')+'</h3><div class="dl-btns"><button data-a="v" data-id="report">'+t('open_report')+'</button><button data-a="v" data-id="set">'+t('open_set')+'</button></div></div>'}

/* ---------- nav + views ---------- */
var ICON={day:'<path d="M4 5h16v14H4zM4 9h16M8 3v4M16 3v4"/>',tasks:'<path d="M5 12l4 4 10-10"/>',notes:'<path d="M6 3h9l4 4v14H6zM9 12h7M9 16h7"/>',ai:'<path d="M12 3l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/>',more:'<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>'};
function nav(v){var act=(v==='report'||v==='set')?'more':v;
return '<nav class="dl-nav">'+['day','tasks','notes','ai','more'].map(function(k){return '<button class="'+(act===k?'on':'')+'" data-a="v" data-id="'+k+'"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+ICON[k]+'</svg><span>'+t('nav_'+k)+'</span></button>'}).join('')+'</nav>'}
function view(v){return v==='day'?dayV():v==='notes'?notesV():v==='ai'?aiV():moreV()}
function langBtn(){return LANG==='ar'?'EN':'العربية'}
function before(){KEEP={};document.querySelectorAll('#app [data-keep]').forEach(function(e){if(e.id)KEEP[e.id]=e.value});var f=document.activeElement;KEEP.__f=f&&f.id&&f.dataset&&f.dataset.keep?f.id:''}
function after(){Object.keys(KEEP).forEach(function(id){if(id==='__f')return;var e=document.getElementById(id);if(e&&KEEP[id])e.value=KEEP[id]});
if(KEEP.__f){var e=document.getElementById(KEEP.__f);if(e)e.focus()}KEEP={};
if(V==='ai'&&typeof window.scrollTo==='function')window.scrollTo(0,document.body.scrollHeight)}

/* ---------- alerts ---------- */
function toastBox(){var b=document.getElementById('dl-toast');if(!b){b=document.createElement('div');b.id='dl-toast';document.body.appendChild(b)}return b}
function toast(text,rid){var b=toastBox(),e=document.createElement('div');e.className='dl-t';
e.innerHTML='<span style="flex:1;overflow-wrap:anywhere">'+esc(text)+'</span>'+(rid?'<button class="xs" data-t="done" data-id="'+esc(rid)+'">'+t('done_lbl')+'</button><button class="xs" data-t="snz" data-id="'+esc(rid)+'">'+t('snooze')+'</button>':'')+'<button class="xs" data-t="x">'+t('dismiss')+'</button>';
b.appendChild(e)}
function notify(title,body,tag){try{if('Notification' in window&&Notification.permission==='granted'&&navigator.serviceWorker&&navigator.serviceWorker.ready){navigator.serviceWorker.ready.then(function(r){r.showNotification(title,{body:body,tag:tag,icon:'icon-192.png',lang:LANG,dir:LANG==='ar'?'rtl':'ltr'})}).catch(function(){})}}catch(e){}}
function snooze(r){var d=new Date(Date.now()+10*60000);r.date=d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate());r.time=p2(d.getHours())+':'+p2(d.getMinutes());r.fired=false}
function tick(){var d=today(),hm=nowHM(),ch=false;
D.reminders.forEach(function(r){if(r.done||r.fired)return;if(r.date<d||(r.date===d&&(r.time||'00:00')<=hm)){r.fired=true;ch=true;toast((r.time?r.time+' ':'')+r.text,r.id);notify(t('rem'),r.text,r.id)}});
D.habits.forEach(function(h){if(!h.time||hDone(h,d))return;var k='h'+h.id+'|'+d;if(D.fired[k])return;if(h.time<=hm){D.fired[k]=1;ch=true;toast(h.time+' '+h.n);notify(t('hab'),h.n,k)}});
Object.keys(D.fired).forEach(function(k){if(k.split('|')[1]!==d){delete D.fired[k];ch=true}});
if(ch)save()}

/* ---------- events ---------- */
function $(id){return document.getElementById(id)}
function val(id){var e=$(id);return e?e.value:''}
function inApp(e){return e.target.closest&&e.target.closest('#app')}
document.addEventListener('click',function(e){
var tb=e.target.closest&&e.target.closest('[data-t]');
if(tb){var id=tb.dataset.id,r=D.reminders.find(function(x){return x.id===id});
if(tb.dataset.t==='done'&&r){r.done=true;save()}else if(tb.dataset.t==='snz'&&r){snooze(r);save()}
var row=tb.closest('.dl-t');if(row)row.remove();if(V==='day')draw();return}
if(!inApp(e))return;var b=e.target.closest('[data-d]');if(!b)return;var a=b.dataset.d,id=b.dataset.id,k=b.dataset.k;
function rd(x){return D.reminders.find(function(r){return r.id===x})}
if(a==='lang'||a==='setlang'){LANG=a==='lang'?(LANG==='ar'?'en':'ar'):id;lsSet(LANGK,LANG);applyLang();draw()}
else if(a==='cap'){var inp=$('dl-cap');if(inp&&capture(k,inp.value)){inp.value='';KEEP={};commit();var n=$('dl-cap');n&&n.focus()}}
else if(a==='radd'){var tx=val('dl-rt').trim();if(tx){D.reminders.push({id:uid('r'),text:tx,date:today(),time:val('dl-rh'),done:false,fired:false});$('dl-rt').value='';commit()}}
else if(a==='rdel'){D.reminders=D.reminders.filter(function(r){return r.id!==id});commit()}
else if(a==='rsnz'){var r=rd(id);if(r){snooze(r);commit()}}
else if(a==='hadd'){var n=val('dl-hn').trim();if(n){D.habits.push({id:uid('h'),n:n,time:val('dl-ht')});$('dl-hn').value='';commit()}}
else if(a==='hdel'){D.habits=D.habits.filter(function(h){return h.id!==id});commit()}
else if(a==='sub'){S.sub=id;S.hand='';draw()}
else if(a==='ntag'){S.tag=id;draw()}
else if(a==='nadd'){var ta=$('dl-n');if(ta&&ta.value.trim()){D.notes.unshift({id:uid('n'),txt:ta.value.trim(),at:new Date().toISOString(),tag:k,pin:false});ta.value='';commit()}}
else if(a==='npin'){var nn=D.notes.find(function(x){return x.id===id});if(nn){nn.pin=!nn.pin;commit()}}
else if(a==='ndel'){D.notes=D.notes.filter(function(x){return x.id!==id});commit()}
else if(a==='n2t'){var n2=D.notes.find(function(x){return x.id===id});if(n2){var tk=norm({id:uid(),t:trunc(n2.txt,140),cat:(C.cats.find(function(c){return c.n.toLowerCase().indexOf(n2.tag==='personal'?'pers':'gen')===0})||C.cats[0]).id,st:C.sts[0].id,due:today(),note:n2.txt.length>140?n2.txt:''});T.unshift(tk);commit()}}
else if(a==='ladd'){var li=$('dl-l');if(li&&capture('log',li.value)){li.value='';commit()}}
else if(a==='ldel'){D.log=D.log.filter(function(x){return x.id!==id});commit()}
else if(a==='hgen'){S.hand=handover();S.msg='';draw()}
else if(a==='hcopy'){try{navigator.clipboard.writeText(S.hand).then(function(){S.msg=t('copied');var m=$('dl-hm');m&&(m.textContent=S.msg)},function(){})}catch(x){}}
else if(a==='aisend'){var ai=$('dl-ai'),tx2=ai?ai.value:'';if(ai)ai.value='';KEEP={};aiSend(tx2)}
else if(a==='chip'){aiSend(t('chip'+id))}
else if(a==='aiclear'){S.chat=[];S.err='';persistChat();draw()}
else if(a==='aikey'){lsSet(KEYK,val('dl-key').trim());lsSet(MODK,val('dl-mod'));S.msg=t('saved');var km=$('dl-km');km&&(km.textContent=S.msg)}
else if(a==='notif'){try{Notification.requestPermission().then(function(){draw()})}catch(x){}}});
document.addEventListener('change',function(e){if(!inApp(e))return;var el=e.target,a=el.dataset&&el.dataset.d,id=el.dataset&&el.dataset.id;if(!a)return;
if(a==='tchk'){var x=find(id);if(x){setDone(x,el.checked);commit()}}
else if(a==='rchk'){var r=D.reminders.find(function(q){return q.id===id});if(r){r.done=el.checked;commit()}}
else if(a==='hchk'){var d=today(),l=arr(D.hlog[d]).filter(function(h){return h!==id});if(el.checked)l.push(id);D.hlog[d]=l;commit()}});
document.addEventListener('keydown',function(e){if(!inApp(e)||e.key!=='Enter')return;var el=e.target;
if(el.id==='dl-cap'){e.preventDefault();var b=document.querySelector('[data-d="cap"][data-k="task"]');b&&b.click()}
else if(el.id==='dl-rt'){e.preventDefault();var b2=document.querySelector('[data-d="radd"]');b2&&b2.click()}
else if(el.id==='dl-l'){e.preventDefault();var b3=document.querySelector('[data-d="ladd"]');b3&&b3.click()}
else if(el.id==='dl-hn'){e.preventDefault();var b4=document.querySelector('[data-d="hadd"]');b4&&b4.click()}
else if(el.id==='dl-ai'&&!e.shiftKey&&(e.ctrlKey||e.metaKey)){e.preventDefault();var b5=document.querySelector('[data-d="aisend"]');b5&&b5.click()}});

/* ---------- styles ---------- */
var st=document.createElement('style');st.textContent=
'.wrap{padding-bottom:96px}'
+'.dl h3{font-size:13px;font-weight:600;color:var(--text-secondary);margin:18px 0 6px;text-transform:none}'
+'.dl-hi{font-size:22px;font-weight:600}'
+'.dl input[type=text],.dl input[type=time],.dl input[type=password],.dl select,.dl textarea{font:inherit;font-size:16px;color:var(--text-primary);background:var(--surface-2);border:.5px solid var(--border-strong);border-radius:var(--radius);padding:8px 10px;min-height:40px}'
+'.dl textarea{width:100%;resize:vertical}.dl label{display:block;margin:8px 0 4px}'
+'.dl-btns{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:8px 0}.dl-btns button{height:38px;padding:0 14px}.dl-btns button.xs{height:28px;padding:0 9px}'
+'.dl-btns button.on{background:var(--bg-accent);color:var(--text-accent);border-color:var(--border-accent)}'
+'.dl-card{padding:4px 12px}.dl-row{display:flex;gap:10px;align-items:center;padding:10px 0;border-top:.5px solid var(--border)}.dl-row:first-child{border-top:none}'
+'.dl-row input[type=checkbox]{width:22px;height:22px;flex:none}.dl-main{flex:1;min-width:0;overflow-wrap:anywhere}.dl-meta{font-size:12px}.dl-done{text-decoration:line-through;color:var(--text-muted)}'
+'.dl-empty{margin:10px 0}.dl-add{display:flex;gap:8px;padding:10px 0;border-top:.5px solid var(--border);align-items:center}.dl-add button{height:40px}'
+'.dl-note{margin:8px 0;padding:10px 12px}'
+'.dl-chat{display:flex;flex-direction:column;gap:8px}.dl-b{max-width:88%;padding:9px 12px;border-radius:14px;white-space:pre-wrap;overflow-wrap:anywhere}'
+'.dl-u{align-self:flex-end;background:var(--bg-accent);color:var(--text-primary)}.dl-a{align-self:flex-start;background:var(--surface-2);border:.5px solid var(--border)}'
+'.dl-tool{align-self:flex-start;font-size:12px;color:var(--text-success);background:var(--bg-success);border-radius:10px;padding:3px 9px}'
+'.dl-err{color:var(--text-danger);background:var(--bg-danger);border-radius:var(--radius);padding:8px 10px;overflow-wrap:anywhere}'
+'.dl-compose{position:sticky;bottom:70px;background:var(--surface-1);padding-top:6px}'
+'.dl-nav{position:fixed;left:0;right:0;bottom:0;z-index:20;display:flex;background:var(--surface-2);border-top:.5px solid var(--border-strong);padding-bottom:env(safe-area-inset-bottom)}'
+'.dl-nav button{flex:1;height:56px;border:none;border-radius:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;font-size:11px;color:var(--text-secondary);background:transparent}'
+'.dl-nav button.on{color:var(--text-accent)}'
+'#dl-toast{position:fixed;top:max(8px,env(safe-area-inset-top));left:8px;right:8px;z-index:50;display:flex;flex-direction:column;gap:6px}'
+'.dl-t{display:flex;gap:6px;align-items:center;background:var(--bg-warning);color:var(--text-primary);border:.5px solid var(--border-strong);border-radius:12px;padding:10px 12px;box-shadow:0 2px 10px rgba(0,0,0,.18)}'
+'.dl-t button{height:30px}';
document.head.appendChild(st);

loadChat();
setInterval(tick,20000);
document.addEventListener('visibilitychange',function(){if(!document.hidden)tick()});
setTimeout(tick,1500);

window.DL={load:load,data:data,view:view,nav:nav,langBtn:langBtn,before:before,after:after,t:t,
_t:{capture:capture,handover:handover,runTool:runTool,tick:tick,streak:streak,aiSend:aiSend,D:D,S:S}};
})();
