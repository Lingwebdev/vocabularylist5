let data=null,selectedIndex=0;
const wordList=document.getElementById("wordList"),searchInput=document.getElementById("search"),wordCount=document.getElementById("wordCount"),detail=document.getElementById("detail"),mainPanel=document.getElementById("mainPanel");
function esc(v){return String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function renderWordList(){
 const q=searchInput.value.trim().toLowerCase();
 const rows=data.vocabulary.map((item,index)=>({item,index})).filter(x=>x.item.word.toLowerCase().includes(q));
 wordCount.textContent=`${rows.length} / ${data.vocabulary.length} WORDS`;wordList.innerHTML="";
 if(!rows.length){wordList.innerHTML='<div class="empty">No matching words.</div>';return;}
 rows.forEach(({item,index})=>{const b=document.createElement("button");b.type="button";b.className="word-item"+(index===selectedIndex?" active":"");b.textContent=item.word;b.addEventListener("click",()=>{selectedIndex=index;renderWordList();renderDetails();mainPanel.scrollTo({top:0,behavior:"smooth"});window.scrollTo({top:0,behavior:"smooth"});});wordList.appendChild(b);});
}
function section(title,content){return `<section class="section"><h2>${title}</h2>${content}</section>`;}
function renderDetails(){
 const x=data.vocabulary[selectedIndex];if(!x)return;
 const examples=(x.examples||[]).map(e=>`<div class="entry"><div class="example-en">${esc(e.en)}</div><div class="example-zh">${esc(e.zh)}</div></div>`).join("")||'<div class="empty">No example available.</div>';
 const forms=(x.forms||[]).map(f=>{
  if(typeof f==="string") return `<div class="entry form-item">${esc(f)}</div>`;
  const formText=f.form||f.word||"";
  const trans=f.translation||"";
  return `<div class="entry form-item"><span class="form-en">${esc(formText)}</span>${trans?` <span class="form-zh">— ${esc(trans)}</span>`:""}</div>`;
 }).join("")||'<div class="empty">No related forms listed.</div>';
 const phrases=(x.phrases_and_collocations||[]).map(p=>`<div class="phrase-card"><div class="phrase-en">${esc(p.phrase)}</div><div class="phrase-zh">${esc(p.translation)}</div></div>`).join("");
 const exercises=(x.exercises||[]).map((e,i)=>`<div class="exercise"><div class="exercise-type">${esc(e.type)} · PRACTICE ${i+1}</div><div class="question">${esc(e.question)}</div>${e.options?.length?`<div class="options">${e.options.map(esc).join("　　")}</div>`:""}<button class="answer-toggle" type="button">Show answer</button><div class="answer" hidden><div><b>Correct answer:</b> ${esc(e.answer)}</div><div class="answer-explanation"><b>Explanation:</b> ${esc(e.explanation || "This answer fits the sentence context.")}</div></div></div>`).join("")||'<div class="empty">No exercise available.</div>';
 detail.innerHTML=`<div class="hero"><div class="topline"><div class="counter">${selectedIndex+1} / ${data.vocabulary.length}</div></div><h1>${esc(x.word)}</h1></div>
 ${section("Meaning",`<button class="meaning-toggle" id="meaningToggle" type="button">Show meaning</button><div class="meaning-text" id="meaningText" hidden>${x.meaning?`<div class="meaning-en">${esc(x.meaning)}</div>`:""}<div class="meaning-zh">${esc(x.meaning_translation || x.meaning || "")}</div></div>`)}
 ${section("Example",examples)}${section("Word Forms",forms)}
 ${section("Phrases & Collocations",phrases?`<div class="phrase-list">${phrases}</div>`:'<div class="empty">No phrases or collocations listed.</div>')}
 ${section("Exercises",exercises)}<div class="footer">Unit 1 · Festivals and Celebrations</div>`;
 const mt=document.getElementById("meaningToggle"),meaning=document.getElementById("meaningText");
 mt.addEventListener("click",()=>{meaning.hidden=!meaning.hidden;mt.textContent=meaning.hidden?"Show meaning":"Hide meaning";});
 detail.querySelectorAll(".answer-toggle").forEach(b=>b.addEventListener("click",()=>{const a=b.nextElementSibling;a.hidden=!a.hidden;b.textContent=a.hidden?"Show answer":"Hide answer";}));
}
searchInput.addEventListener("input",renderWordList);
fetch("./vocabulary.json").then(r=>{if(!r.ok)throw Error("Could not load vocabulary.json");return r.json();}).then(d=>{if(!Array.isArray(d.vocabulary))throw Error("The JSON file has no vocabulary array.");data=d;renderWordList();renderDetails();}).catch(e=>{wordCount.textContent="Data loading error";detail.innerHTML=`<div class="empty"><b>Unable to load vocabulary.json.</b><br>${esc(e.message)}<br><br>Keep all files together and use a local web server.</div>`;});
