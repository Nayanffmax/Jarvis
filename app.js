const $ = (id) => document.getElementById(id);
const KEY = "jarvis_v01_data";
let data = JSON.parse(localStorage.getItem(KEY) || '{"tasks":[],"notes":[],"clients":[]}');
let activeTab = "tasks";

function save(){ localStorage.setItem(KEY, JSON.stringify(data)); render(); }
function say(message){ $("response").textContent = message; $("actionArea").innerHTML = ""; }
function escapeHTML(s){ return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
function render(){
  $("taskCount").textContent = data.tasks.filter(x=>!x.done).length;
  $("noteCount").textContent = data.notes.length;
  $("clientCount").textContent = data.clients.length;
  document.querySelectorAll(".tab").forEach(b=>b.classList.toggle("active",b.dataset.tab===activeTab));
  const list = data[activeTab];
  const content = $("workspaceContent");
  if(activeTab==="tasks") content.innerHTML = `<form class="mini-form" id="quickForm"><input id="quickInput" placeholder="Add a task…" required><button>Add</button></form>` + (list.length ? list.map((x,i)=>`<div class="item ${x.done?"done":""}"><input type="checkbox" data-done="${i}" ${x.done?"checked":""}><div class="item-text">${escapeHTML(x.text)}<small>${new Date(x.created).toLocaleString()}</small></div><button data-delete="${i}">Delete</button></div>`).join("") : `<div class="empty">No tasks yet. Add your first task above.</div>`);
  if(activeTab==="notes") content.innerHTML = `<form class="mini-form" id="quickForm"><input id="quickInput" placeholder="Write a note…" required><button>Save</button></form>` + (list.length ? list.map((x,i)=>`<div class="item"><div class="item-text">${escapeHTML(x.text)}<small>${new Date(x.created).toLocaleString()}</small></div><button data-delete="${i}">Delete</button></div>`).join("") : `<div class="empty">Your saved notes will appear here.</div>`);
  if(activeTab==="clients") content.innerHTML = `<form class="mini-form" id="clientForm"><input id="clientName" placeholder="Client name" required><button>Add</button></form>` + (list.length ? list.map((x,i)=>`<div class="item"><div class="item-text">${escapeHTML(x.name)}<small>${escapeHTML(x.phone||"No phone saved")}</small></div><button data-delete="${i}">Delete</button></div>`).join("") : `<div class="empty">Keep your business contacts organised here.</div>`);
  const quick = $("quickForm"); if(quick) quick.addEventListener("submit",e=>{e.preventDefault();const v=$("quickInput").value.trim();if(v){data[activeTab].unshift({text:v,done:false,created:Date.now()});save();}});
  const cf=$("clientForm"); if(cf) cf.addEventListener("submit",e=>{e.preventDefault();const v=$("clientName").value.trim();if(v){data.clients.unshift({name:v,phone:""});save();}});
  content.querySelectorAll("[data-done]").forEach(el=>el.addEventListener("change",()=>{data.tasks[+el.dataset.done].done=el.checked;save();}));
  content.querySelectorAll("[data-delete]").forEach(el=>el.addEventListener("click",()=>{data[activeTab].splice(+el.dataset.delete,1);save();}));
}
function help(){say("I can currently manage local tasks, notes and client names, and prepare a phone-call link. Try: “add task prepare invoice”, “save note meeting moved to Friday”, “add client Alex”, “show tasks”, or “call 9876543210”.");}
function runCommand(raw){
  const cmd=raw.trim(); if(!cmd)return; const low=cmd.toLowerCase();
  $("commandInput").value="";
  if(/^(help|what can you do)/i.test(low)){help();return;}
  let m;
  if((m=low.match(/^(add task|create task|remind me to)\s+(.+)/))){data.tasks.unshift({text:cmd.slice(m[0].indexOf(" ")+1).replace(/^(task|to)\s+/i,""),done:false,created:Date.now()});save();say("Task added to your local workspace.");return;}
  if((m=low.match(/^(save note|add note|note)\s+(.+)/))){data.notes.unshift({text:cmd.replace(/^(save note|add note|note)\s+/i,""),created:Date.now()});save();say("Note saved on this iPhone/browser.");return;}
  if((m=low.match(/^add client\s+(.+)/))){data.clients.unshift({name:cmd.replace(/^add client\s+/i,""),phone:""});save();say("Client added. You can add more contact details in a later version.");return;}
  if(/^(show|list)\s+(my\s+)?tasks/.test(low)){activeTab="tasks";render();say(`You have ${data.tasks.filter(x=>!x.done).length} open task(s).`);return;}
  if(/^(show|list)\s+(my\s+)?notes/.test(low)){activeTab="notes";render();say(`You have ${data.notes.length} saved note(s).`);return;}
  if(/^(show|list)\s+(my\s+)?clients/.test(low)){activeTab="clients";render();say(`You have ${data.clients.length} client(s) saved.`);return;}
  if((m=low.match(/^(call|phone)\s+([+0-9][0-9\s()-]{5,})$/))){
    const number=m[2].replace(/[\s()-]/g,"");
    say("I can open your iPhone's phone handler. Review the number and tap Call; JARVIS cannot place a silent call.");
    $("actionArea").innerHTML=`<div class="action-card">Call <strong>${escapeHTML(number)}</strong>?<br><a href="tel:${escapeHTML(number)}">Open phone app</a></div>`;return;
  }
  say("I don't have a tool for that command yet. Try “help” to see what this first version can do. We can add new tools as we build JARVIS.");
}
$("sendBtn").addEventListener("click",()=>runCommand($("commandInput").value));
$("commandInput").addEventListener("keydown",e=>{if(e.key==="Enter")runCommand($("commandInput").value);});
$("helpBtn").addEventListener("click",help);
document.querySelectorAll(".tab").forEach(b=>b.addEventListener("click",()=>{activeTab=b.dataset.tab;render();}));
$("micBtn").addEventListener("click",()=>{
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SR){say("Voice recognition is not available in this browser. You can still type commands; we can add another voice option later.");return;}
  const rec=new SR();rec.lang="en-IN";rec.interimResults=false;
  $("micBtn").textContent="Listening…";
  rec.onresult=e=>{const text=e.results[0][0].transcript;$("commandInput").value=text;runCommand(text);};
  rec.onerror=()=>say("I couldn't hear that clearly. Try again or type your command.");
  rec.onend=()=>$("micBtn").textContent="◉  Voice input";
  rec.start();
});
if("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("./sw.js").catch(()=>{});
render();