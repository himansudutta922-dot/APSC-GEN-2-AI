(() => {
const $=id=>document.getElementById(id), KEY="apsc2030_v2";
const topics={
"Foundation":["Indian history: ancient","Indian history: medieval","Modern India and freedom movement","Indian geography","Indian polity and Constitution","Indian economy basics","Environment and ecology","General science","English comprehension","CSAT: reasoning and numeracy"],
"Assam Studies":["History of Assam","Ahom kingdom","Geography of Assam","Assam society and culture","Assam economy","Assam polity and administration","Assam movements and modern history"],
"APSC Mains practice":["Essay writing","Ethics and integrity","Governance","Indian society","Answer writing: 150 words","Answer writing: 250 words"]
};
const bank=[
["Who founded the Maurya Empire?","Chandragupta Maurya",["Ashoka","Bindusara","Harsha"]],
["The Battle of Saraighat was fought in which year?","1671",["1526","1757","1826"]],
["Which Article deals with equality before law?","Article 14",["Article 19","Article 21","Article 32"]],
["Kaziranga is famous for which animal?","One-horned rhinoceros",["Asiatic lion","Snow leopard","Red panda"]],
["The Brahmaputra enters Assam near which area?","Sadiya",["Dhubri","Silchar","Goalpara"]],
["Who was the first President of India?","Rajendra Prasad",["S. Radhakrishnan","Zakir Husain","V. V. Giri"]],
["The largest planet in the Solar System is:","Jupiter",["Saturn","Earth","Neptune"]],
["The headquarters of RBI is in:","Mumbai",["New Delhi","Kolkata","Chennai"]],
["Which gas is most abundant in Earth's atmosphere?","Nitrogen",["Oxygen","Carbon dioxide","Argon"]],
["The Constitution of India was adopted on:","26 November 1949",["15 August 1947","26 January 1950","2 October 1950"]],
["Who was the founder of the Ahom kingdom in Assam?","Sukapha",["Rudra Singha","Lachit Borphukan","Gadadhar Singha"]],
["The capital of Assam is:","Dispur",["Guwahati","Jorhat","Tezpur"]],
["Which river is known as Tsangpo in Tibet?","Brahmaputra",["Ganga","Indus","Teesta"]],
["Fundamental Duties were added by which amendment?","42nd Amendment",["44th","52nd","73rd"]],
["The Planning Commission was replaced by:","NITI Aayog",["Finance Commission","UPSC","CAG"]],
["Which soil is generally suitable for tea cultivation in Assam?","Well-drained acidic soil",["Saline soil","Desert soil","Alkaline marsh soil"]],
["The term biodiversity refers to:","Variety of life",["Climate only","Soil types only","Mineral resources"]],
["Who led the Battle of Saraighat for the Ahoms?","Lachit Borphukan",["Maniram Dewan","Piyali Phukan","Gopinath Bordoloi"]],
["Which body conducts the Civil Services Examination?","UPSC",["SSC","NTA","CAG"]],
["The minimum age to vote in India is:","18 years",["16 years","21 years","25 years"]]
];
let data=load(), currentExam=null;
function load(){try{return JSON.parse(localStorage.getItem(KEY))||{done:{},logs:[],exams:[],tasks:{},settings:{target:6,alarm:"06:00",ai:"",cloud:""}}}catch(e){return {done:{},logs:[],exams:[],tasks:{},settings:{target:6,alarm:"06:00",ai:"",cloud:""}}}}
function save(){localStorage.setItem(KEY,JSON.stringify(data));render()}
function today(){return new Date().toISOString().slice(0,10)}
function shuffle(a){return [...a].sort(()=>Math.random()-.5)}
function setTab(id){document.querySelectorAll(".tab").forEach(x=>x.classList.toggle("show",x.id===id));document.querySelectorAll("nav button").forEach(x=>x.classList.toggle("active",x.dataset.tab===id))}
document.querySelectorAll("nav button").forEach(b=>b.onclick=()=>setTab(b.dataset.tab));
function render(){
let all=Object.values(topics).flat(), completed=all.filter(t=>data.done[t]).length, coverage=Math.round(completed/all.length*100);
let hrs=data.logs.reduce((s,x)=>s+Number(x.hours||0),0), avg=data.exams.length?data.exams.reduce((s,x)=>s+x.pct,0)/data.exams.length:0;
let consistency=Math.min(100,new Set(data.logs.map(x=>x.date)).size/30*100);
$("coverage").textContent=coverage+"%";$("topicCount").textContent=`${completed}/${all.length} topics completed`;$("hours").textContent=hrs.toFixed(1);$("examCount").textContent=data.exams.length;
$("readiness").textContent=Math.round(coverage*.4+avg*.4+consistency*.2)+"%";
$("todayTasks").innerHTML=["Study at least "+(data.settings.target||6)+" hours","Revise yesterday's notes","Solve 10 practice questions","Read current affairs"].map((x,i)=>`<p>• ${x}</p>`).join("");
$("studyHistory").innerHTML=data.logs.slice(-12).reverse().map(x=>`<p>${x.date} · ${x.subject} · ${x.hours}h — ${esc(x.note||"")}</p>`).join("")||"No study sessions yet.";
$("recentResults").innerHTML=data.exams.slice(-5).reverse().map(x=>`<p>${x.date} · ${x.type} · ${x.score}/${x.total} (${x.pct}%)</p>`).join("")||"No exams attempted yet.";
$("syllabusList").innerHTML=Object.entries(topics).map(([group,arr])=>`<article><h3>${group}</h3>${arr.map(t=>`<div class="topic"><label><input type="checkbox" data-topic="${esc(t)}" ${data.done[t]?"checked":""}>${esc(t)}</label></div>`).join("")}</article>`).join("");
document.querySelectorAll("[data-topic]").forEach(c=>c.onchange=()=>{data.done[c.dataset.topic]=c.checked;save()});
}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
$("studyDate").value=today();$("saveStudy").onclick=()=>{let h=Number($("studyHours").value);if(!(h>0&&h<=16))return alert("Enter hours between 0 and 16.");data.logs.push({date:$("studyDate").value,subject:$("subject").value,hours:h,note:$("studyNote").value});$("studyNote").value="";save();alert("Study session saved.")};
$("quickStudy").onclick=()=>{data.logs.push({date:today(),subject:"General study",hours:1,note:"Quick log"});save()};
document.querySelectorAll("[data-exam]").forEach(b=>b.onclick=()=>startExam(b.dataset.exam));
function startExam(type){let n=type==="daily"?10:type==="weekly"?25:50, qs=shuffle(bank).slice(0,Math.min(n,bank.length));currentExam={type,qs,answers:{}};let html=`<h3>${type.toUpperCase()} TEST · ${qs.length} questions</h3><p>Choose one answer for each question, then submit.</p>`;
qs.forEach((q,i)=>{let opts=shuffle([q[1],...q[2]]);html+=`<div class="exam-question"><b>${i+1}. ${q[0]}</b>${opts.map(o=>`<label><input type="radio" name="q${i}" value="${esc(o)}"> ${esc(o)}</label>`).join("")}</div>`});
$("examArea").innerHTML=html+`<button id="submitExam">Submit exam</button>`;$("submitExam").onclick=()=>finishExam();}
function finishExam(){let score=0;currentExam.qs.forEach((q,i)=>{let a=document.querySelector(`input[name="q${i}"]:checked`);if(a&&a.value===q[1])score++});let total=currentExam.qs.length,pct=Math.round(score/total*100);data.exams.push({date:today(),type:currentExam.type,score,total,pct});save();$("examArea").innerHTML=`<h3>Result: ${score}/${total} (${pct}%)</h3><p>${pct>=70?"Good progress. Keep revising.":"Review every incorrect answer and revise weak areas."}</p>`;currentExam=null;}
$("askMentor").onclick=async()=>{let q=$("mentorQuestion").value.trim(), endpoint=$("aiEndpoint").value.trim()||window.APSC_CONFIG.aiEndpoint;if(!q)return; if(!endpoint){$("mentorAnswer").textContent="AI is not connected yet. Deploy the Cloudflare Worker described in README.md, then add its URL in Settings.";return} $("mentorAnswer").textContent="Thinking…";try{let r=await fetch(endpoint,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({question:q,mode:"teacher_and_strict_examiner"})});let j=await r.json();$("mentorAnswer").textContent=j.answer||j.error||JSON.stringify(j)}catch(e){$("mentorAnswer").textContent="Could not reach AI endpoint. Check the Worker URL and deployment."}};
$("saveSettings").onclick=()=>{data.settings={target:Number($("targetHours").value)||6,alarm:$("alarmTime").value,ai:$("aiEndpoint").value,cloud:$("cloudEndpoint").value};save();alert("Settings saved.")};
$("targetHours").value=data.settings.target||6;$("alarmTime").value=data.settings.alarm||"06:00";$("aiEndpoint").value=data.settings.ai||"";$("cloudEndpoint").value=data.settings.cloud||"";
$("exportData").onclick=()=>{let a=document.createElement("a"),blob=new Blob([JSON.stringify(data,null,2)],{type:"application/json"});a.href=URL.createObjectURL(blob);a.download="apsc2030-progress.json";a.click();URL.revokeObjectURL(a.href)};
$("importData").onchange=async e=>{try{data=JSON.parse(await e.target.files[0].text());save();alert("Backup imported.")}catch(x){alert("Invalid backup file.")}};
$("clearData").onclick=()=>{if(confirm("Delete all progress from this browser?")){localStorage.removeItem(KEY);data=load();render()}};
$("notifyBtn").onclick=async()=>{if(!("Notification"in window))return alert("Notifications are not supported in this browser.");let p=await Notification.requestPermission();alert("Notification permission: "+p+". Keep this site open for in-page reminders.")};
function reminder(){let now=new Date(),t=data.settings.alarm||"06:00",key="apsc-alarm-"+today()+"-"+t;if(now.getHours()===Number(t.slice(0,2))&&now.getMinutes()===Number(t.slice(3))&&!sessionStorage.getItem(key)){sessionStorage.setItem(key,"1");if(Notification.permission==="granted")new Notification("APSC 2030 study reminder",{body:"Start your planned study session."});else alert("APSC 2030: time to study!");}}
setInterval(reminder,30000);
async function loadNews(){try{let r=await fetch(window.APSC_CONFIG.newsFile+"?v="+Date.now());let arr=await r.json();$("newsList").innerHTML=arr.length?arr.map(n=>`<div class="newsitem"><b>${esc(n.title)}</b><p>${esc(n.source||"Source")} · ${esc(n.date||"")}</p><a href="${esc(n.url||"#")}" target="_blank" rel="noopener">Read source</a></div>`).join(""):"No headlines yet."}catch(e){$("newsList").textContent="News feed unavailable. See README for scheduled RSS setup."}}
$("installBtn").onclick=()=>alert("Use browser menu → Add to Home screen.");
if("serviceWorker"in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("sw.js").catch(()=>{}));
render();loadNews();
})();