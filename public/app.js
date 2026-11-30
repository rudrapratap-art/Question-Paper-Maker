const $=id=>document.getElementById(id);
const STORE="qpm_v1";
let state=load(), editingId=null, selectedBank=new Set();
const defaults={paperSize:"A4",orientation:"portrait",layoutStyle:"compact",columns:"2",optionLayout:"inline",fontSize:"9.5",questionSpacing:"3",pageMargin:"12",fontFamily:"Noto Sans Devanagari",numbering:"decimal",answerKey:false,showMarks:true,showSection:true};
state.settings={...defaults,...(state.settings||{})};state.questions=state.questions||[];state.bank=state.bank||[];
function load(){try{return JSON.parse(localStorage.getItem(STORE))||{}}catch{return {}}}
function save(){localStorage.setItem(STORE,JSON.stringify(state));updateCounts();renderQuestions();renderBank();renderPreview()}
function esc(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function toast(s){let t=$("toast");t.textContent=s;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2200)}
function details(){return Object.fromEntries(["school","exam","className","subject","session","duration","maxMarks","instructions"].map(k=>[k,$(k).value]))}
function settings(){let o={};Object.keys(defaults).forEach(k=>{let el=$(k);if(el)o[k]=el.type==="checkbox"?el.checked:el.value});return o}
function updateCounts(){$("bankCount").textContent=state.bank.length;$("questionCount").textContent=state.questions.length;$("questionCount").parentElement.lastChild.textContent=state.questions.length}
function typeName(t){return ({mcq:"MCQ","very-short":"Very short answer",short:"Short answer",long:"Long answer",numerical:"Numerical",fill:"Fill in the blanks","true-false":"True / False"})[t]||t}
function openModal(q=null){editingId=q?.id||null;$("modalTitle").textContent=q?"Edit Question":"Add Question";$("qType").value=q?.type||"mcq";$("qMarks").value=q?.marks??1;$("qText").innerHTML=q?.question||"";["A","B","C","D"].forEach((x,i)=>$("opt"+x).value=q?.options?.[i]||"");$("qAnswer").value=q?.answer||"";$("qExplanation").value=q?.explanation||"";$("qSubject").value=q?.subject||$("subject").value;$("qChapter").value=q?.chapter||"";$("qSection").value=q?.section||"";toggleOptions();$("modal").classList.remove("hidden")}
function closeModal(){$("modal").classList.add("hidden")}
function toggleOptions(){$("optionsFields").style.display=["mcq","true-false"].includes($("qType").value)?"grid":"none"}
function getModalQuestion(){let type=$("qType").value;return {id:editingId||crypto.randomUUID(),type,marks:Number($("qMarks").value)||0,question:$("qText").innerHTML.trim(),options:["A","B","C","D"].map(x=>$("opt"+x).value.trim()),answer:$("qAnswer").value,explanation:$("qExplanation").value,subject:$("qSubject").value,chapter:$("qChapter").value,section:$("qSection").value}}
function renderQuestions(){$("questionList").innerHTML=state.questions.length?state.questions.map((q,i)=>`<div class="q-card"><div class="q-index">${i+1}</div><div class="q-body">${q.question||"<i>Untitled question</i>"}<div class="q-meta">${typeName(q.type)} · ${q.marks} mark(s) ${q.chapter?"· "+esc(q.chapter):""}</div></div><div class="q-actions"><button class="icon-btn" title="Move up" onclick="moveQ(${i},-1)">↑</button><button class="icon-btn" title="Move down" onclick="moveQ(${i},1)">↓</button><button class="icon-btn" title="Edit" onclick="editQ('${q.id}')">✎</button><button class="icon-btn" title="Delete" onclick="deleteQ('${q.id}')">×</button></div></div>`).join(""):'<div class="empty">No questions yet. Click “Add Question” to begin.</div>'}
window.editQ=id=>openModal(state.questions.find(q=>q.id===id));
window.deleteQ=id=>{if(confirm("Delete this question from the paper?")){state.questions=state.questions.filter(q=>q.id!==id);save()}};
window.moveQ=(i,d)=>{let j=i+d;if(j<0||j>=state.questions.length)return;[state.questions[i],state.questions[j]]=[state.questions[j],state.questions[i]];save()};
function number(i){let n=state.settings.numbering;if(n==="roman")return ["I","II","III","IV","V","VI","VII","VIII","IX","X"][i]||i+1;if(n==="alpha")return String.fromCharCode(65+i);return i+1}
function renderPreview(){
 const d=details(),s={...state.settings},p=$("paperPreview");p.className=`paper ${s.layoutStyle} cols-${s.columns} ${s.orientation}`;
 p.style.fontSize=s.fontSize+"pt";p.style.setProperty("--qspace",s.questionSpacing+"pt");p.style.padding=s.pageMargin+"mm";$("previewMeta").textContent=`${s.paperSize} • ${s.layoutStyle} • ${s.columns} column(s)`;
 let total=state.questions.reduce((a,q)=>a+(Number(q.marks)||0),0);
 let html=`<header class="paper-head">${d.school?`<h2>${esc(d.school)}</h2>`:""}<h3>${esc(d.exam||"QUESTION PAPER")}</h3><div>${esc(d.className)} ${d.subject?" | "+esc(d.subject):""} ${d.session?" | "+esc(d.session):""}</div><div class="meta"><span>Time: ${esc(d.duration||"________")}</span><span>Maximum Marks: ${esc(d.maxMarks||total)}</span></div></header>`;
 if($("showRoll").checked)html+='<div class="student-line"><span>Name: __________________________</span><span>Roll No.: ______________</span></div>';
 if($("showInstructions").checked&&d.instructions)html+=`<div class="instructions"><b>General Instructions:</b> ${esc(d.instructions)}</div>`;
 html+='<div class="paper-questions">';
 let lastSection="";
 state.questions.forEach((q,i)=>{
 if(s.showSection&&q.section&&q.section!==lastSection){html+=`</div><div class="section-heading">${esc(q.section)}</div><div class="paper-questions">`;lastSection=q.section}
 html+=`<div class="paper-question"><span class="qnum">${number(i)}.</span><span>${q.question||""}</span>${s.showMarks?`<span class="marks">[${q.marks}]</span>`:""}`;
 if(q.type==="mcq"||q.type==="true-false"){let opts=q.type==="true-false"?["True","False"]:q.options;let vals=q.type==="true-false"?["A","B"]:["A","B","C","D"];html+=`<div class="options ${s.optionLayout}">${opts.map((v,j)=>v?`<span>(${vals[j]}) ${esc(v)}</span>`:"").join("")}</div>`}
 html+="</div>";
 });
 html+="</div><div class='paper-footer'>— End of Question Paper —</div>";
 p.innerHTML=html;
 if(s.answerKey){let answers=state.questions.filter(q=>q.answer||q.explanation);if(answers.length){p.innerHTML+=`<div class="answer-page" style="break-before:page;padding-top:20px"><h2 style="text-align:center">Answer Key</h2>${answers.map(q=>`<p>${number(state.questions.indexOf(q))}. ${esc(q.answer||"")} ${q.explanation?"— "+esc(q.explanation):""}</p>`).join("")}</div>`}}
}
function renderBank(){let term=($("searchBank")?.value||"").toLowerCase(),type=$("filterType")?.value||"";let arr=state.bank.filter(q=>(!type||q.type===type)&&[q.question,q.subject,q.chapter].join(" ").toLowerCase().includes(term));$("bankList").innerHTML=arr.length?arr.map(q=>`<div class="bank-row"><input type="checkbox" ${selectedBank.has(q.id)?"checked":""} onchange="toggleBank('${q.id}',this.checked)"><div class="desc">${q.question||""}<small>${typeName(q.type)} · ${esc(q.subject||"No subject")} · ${esc(q.chapter||"No chapter")} · ${q.marks} mark(s)</small></div><button class="icon-btn" onclick="editBank('${q.id}')">✎</button></div>`).join(""):'<div class="empty">No matching questions. Add a question or import a file.</div>'}
window.toggleBank=(id,on)=>{on?selectedBank.add(id):selectedBank.delete(id)};
window.editBank=id=>{let q=state.bank.find(x=>x.id===id);openModal(q);$("saveQuestion").dataset.bank="true"};
function addBank(q){if(!state.bank.some(x=>x.id===q.id))state.bank.push(q)}
function importRows(rows){let added=0;rows.forEach(r=>{let get=(...keys)=>{let k=Object.keys(r).find(k=>keys.includes(k.toLowerCase().replace(/[\s_-]/g,"")));return k?r[k]:""};let q={id:crypto.randomUUID(),type:String(get("type","questiontype")||"mcq").toLowerCase(),question:String(get("question","questiontext")||""),options:["a","b","c","d"].map(x=>String(get("option"+x,x)||"")),answer:String(get("answer","correctanswer")||"").toUpperCase(),marks:Number(get("marks")||1),explanation:String(get("explanation","modelanswer")||""),subject:String(get("subject")||""),chapter:String(get("chapter","topic")||""),section:String(get("section")||"")};if(q.question){state.bank.push(q);added++}});save();toast(`${added} question(s) imported`)}
function exportJSON(){let blob=new Blob([JSON.stringify({version:1,bank:state.bank,questions:state.questions,details:details(),settings:state.settings},null,2)],{type:"application/json"});download(blob,"question-paper-backup.json")}
function download(blob,name){let a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;a.click();URL.revokeObjectURL(a.href)}
function exportCSV(){let rows=[["type","question","optionA","optionB","optionC","optionD","answer","marks","explanation","subject","chapter","section"],...state.bank.map(q=>[q.type,q.question,...q.options,q.answer,q.marks,q.explanation,q.subject,q.chapter,q.section])];let csv=rows.map(r=>r.map(v=>'"'+String(v??"").replace(/"/g,'""')+'"').join(",")).join("\n");download(new Blob(["\ufeff"+csv],{type:"text/csv;charset=utf-8"}),"question-bank.csv")}
function printPaper(){renderPreview();document.body.classList.add("printing");window.print();setTimeout(()=>document.body.classList.remove("printing"),1000)}
document.querySelectorAll(".nav").forEach(b=>b.onclick=()=>{document.querySelectorAll(".nav,.tab-page").forEach(x=>x.classList.remove("active"));b.classList.add("active");$(b.dataset.tab).classList.add("active");if(b.dataset.tab==="bank")renderBank()});
$("addQuestion").onclick=$("addQuestionTop").onclick=$("newBankQuestion").onclick=()=>{ $("saveQuestion").dataset.bank=$("newBankQuestion")===document.activeElement?"true":"";openModal()};
$("closeModal").onclick=$("cancelModal").onclick=closeModal;$("qType").onchange=toggleOptions;
document.querySelectorAll(".formatbar button").forEach(b=>b.onclick=()=>{document.execCommand(b.dataset.cmd,false,null);$("qText").focus()});
$("saveQuestion").onclick=()=>{let q=getModalQuestion();if(!q.question.replace(/<[^>]*>/g,"").trim()){toast("Please enter the question text");return}let toBank=$("saveQuestion").dataset.bank==="true";if(editingId){let idx=state.questions.findIndex(x=>x.id===editingId);if(idx>=0)state.questions[idx]=q;let bi=state.bank.findIndex(x=>x.id===editingId);if(bi>=0)state.bank[bi]=q}else{state.questions.push(q)}if(toBank)addBank(q);$("saveQuestion").dataset.bank="";closeModal();save();toast("Question saved")};
["school","exam","className","subject","session","duration","maxMarks","instructions","showRoll","showInstructions"].forEach(id=>$(id).addEventListener("input",()=>{state.details=details();save()}));
Object.keys(defaults).forEach(id=>{let el=$(id);if(!el)return;el.value=state.settings[id];if(el.type==="checkbox")el.checked=!!state.settings[id];el.addEventListener("input",()=>{state.settings=settings();if(id==="fontSize")$("fontOut").textContent=el.value+" pt";if(id==="questionSpacing")$("spacingOut").textContent=el.value+" pt";if(id==="pageMargin")$("marginOut").textContent=el.value+" mm";save()})});
$("fontOut").textContent=state.settings.fontSize+" pt";$("spacingOut").textContent=state.settings.questionSpacing+" pt";$("marginOut").textContent=state.settings.pageMargin+" mm";
$("refreshPreview").onclick=renderPreview;$("printBtn").onclick=printPaper;$("exportBtn").onclick=exportJSON;
$("importBtn").onclick=()=>$("fileInput").click();
$("fileInput").onchange=async e=>{let f=e.target.files[0];if(!f)return;try{let ext=f.name.split(".").pop().toLowerCase();if(ext==="json"){let data=JSON.parse(await f.text());if(Array.isArray(data))importRows(data);else{if(data.bank)state.bank.push(...data.bank);if(data.questions)state.questions.push(...data.questions);if(data.details)Object.entries(data.details).forEach(([k,v])=>{if($(k))$(k).value=v});if(data.settings)state.settings={...state.settings,...data.settings};save();toast("Backup imported")}}else if(ext==="csv"){let text=await f.text();let wb=XLSX.read(text,{type:"string"});importRows(XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{defval:""}))}else{let ab=await f.arrayBuffer(),wb=XLSX.read(ab);importRows(XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{defval:""}))}}catch(err){alert("Import failed: "+err.message)}e.target.value=""};
$("searchBank").oninput=renderBank;$("filterType").onchange=renderBank;
$("addSelected").onclick=()=>{let chosen=state.bank.filter(q=>selectedBank.has(q.id));state.questions.push(...chosen.map(q=>({...q,id:crypto.randomUUID()})));save();toast(`${chosen.length} question(s) added to paper`);selectedBank.clear()};
$("downloadTemplate").onclick=()=>download(new Blob(["type,question,optionA,optionB,optionC,optionD,answer,marks,explanation,subject,chapter,section\nmcq,SI unit of force?,Joule,Newton,Watt,Pascal,B,1,,Physics,Force,Section A\nshort,Define force,,,,,,2,,Physics,Force,Section B"],{type:"text/csv"}),"question-template.csv");
renderQuestions();renderBank();renderPreview();updateCounts();
