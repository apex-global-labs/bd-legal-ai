const pageLabels={"dashboard":"ড্যাশবোর্ড","new-document":"নতুন নথি","ai-assistant":"AI সহকারী","training":"Training Center","knowledge":"জ্ঞানভান্ডার","documents":"আমার নথি","history":"ইতিহাস","settings":"সেটিংস"};
const sidebar=document.querySelector("#sidebar");
const pageName=document.querySelector("#page-name");
const pageContent=document.querySelector("#page-content");
const toast=document.querySelector("#toast");
const menuToggle=document.querySelector("#menu-toggle");
const menuBackdrop=document.querySelector("#sidebar-backdrop");
const themeToggle=document.querySelector("#theme-toggle");
const themeStorageKey="bd-legal-ai-theme";
const dashboardMarkup=pageContent.innerHTML;
let toastTimer;
let activeDraftType="CR নথি";
function showToast(message){toast.textContent=message;toast.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove("show"),2600)}
function syncPage(page){if(!pageLabels[page])page="dashboard";pageName.textContent=pageLabels[page];document.querySelectorAll(".nav-link[data-page]").forEach(link=>{const active=link.dataset.page===page;link.classList.toggle("active",active);if(active)link.setAttribute("aria-current","page");else link.removeAttribute("aria-current")});return page}
function closeMenu({restoreFocus=false}={}){sidebar.classList.remove("open");sidebar.inert=window.matchMedia("(max-width: 720px)").matches;menuToggle.setAttribute("aria-expanded","false");menuToggle.setAttribute("aria-label","মেনু খুলুন");menuBackdrop.hidden=true;if(restoreFocus&&window.matchMedia("(max-width: 720px)").matches)menuToggle.focus()}
function openMenu(){sidebar.inert=false;sidebar.classList.add("open");menuToggle.setAttribute("aria-expanded","true");menuToggle.setAttribute("aria-label","মেনু বন্ধ করুন");menuBackdrop.hidden=false;sidebar.querySelector(".brand")?.focus()}
const draftTemplates={
"CR নথি":"নথির শিরোনাম: অভিযোগ রেজিস্টার (CR)\n\n১. অভিযোগকারী/আবেদনকারীর পরিচিতি:\n\n২. ঘটনার বিবরণ (প্রদত্ত তথ্য অনুযায়ী):\n\n৩. তারিখ ও স্থান:\n\n৪. সংশ্লিষ্ট নথি/সংযুক্তি:\n\n৫. যাচাই ও পর্যালোচনার জন্য নোট:\n",
"GR নথি":"নথির শিরোনাম: জেনারেল রেজিস্টার (GR)\n\n১. রেজিস্টার/রেফারেন্স নম্বর:\n\n২. প্রাপ্তির তারিখ:\n\n৩. বিষয়:\n\n৪. সারসংক্ষেপ (প্রদত্ত তথ্য অনুযায়ী):\n\n৫. পরবর্তী পদক্ষেপ/নোট:\n",
"FIR":"নথির শিরোনাম: FIR — প্রাথমিক খসড়া কাঠামো\n\n১. থানার/রেফারেন্স তথ্য:\n\n২. তথ্যদাতার বিবরণ:\n\n৩. ঘটনার তারিখ, সময় ও স্থান:\n\n৪. ঘটনার বিবরণ (শুধু সরবরাহকৃত তথ্য):\n\n৫. সংশ্লিষ্ট ব্যক্তি/সাক্ষী (যদি প্রযোজ্য):\n\n৬. সংযুক্তি ও পর্যালোচনা নোট:\n",
"CD / Case Diary":"নথির শিরোনাম: Case Diary (CD) — কাঠামো\n\n১. মামলা/রেফারেন্স নম্বর:\n\n২. ডায়েরির তারিখ:\n\n৩. তদন্ত কার্যক্রমের নোট (প্রদত্ত তথ্য):\n\n৪. সাক্ষ্য/উপাদানের রেফারেন্স:\n\n৫. পরবর্তী কার্যক্রম:\n",
"আবেদন":"নথির শিরোনাম: আবেদনপত্র — খসড়া কাঠামো\n\nবরাবর,\n[প্রাপক/কর্তৃপক্ষ]\n\nবিষয়: [আবেদনের বিষয়]\n\nজনাব/মহোদয়,\n\n[আবেদনের কারণ ও প্রাসঙ্গিক তথ্য]\n\n[প্রার্থিত প্রতিকার/অনুরোধ]\n\nবিনীত,\n[আবেদনকারীর নাম ও পরিচিতি]\n[তারিখ]\n",
"অন্যান্য নথি":"নথির শিরোনাম: [নথির নাম]\n\n১. রেফারেন্স/তারিখ:\n\n২. উদ্দেশ্য/বিষয়:\n\n৩. প্রাসঙ্গিক তথ্য:\n\n৪. বিবরণ:\n\n৫. পর্যালোচনা ও সংযুক্তি:\n"
};
function renderDocumentWorkspace(){
pageContent.innerHTML=`<section class="workspace-page" aria-labelledby="workspace-title">
<div class="workspace-heading"><div><p class="eyebrow">UNICODE DOCUMENT WORKSPACE</p><h1 id="workspace-title">বাংলা নথি প্রস্তুতি</h1><p class="subtitle">নথির ধরন বেছে নিয়ে Unicode বাংলায় খসড়া লিখুন ও সম্পাদনা করুন।</p></div><span class="workspace-status">Draft • শুধু এই সেশনে</span></div>
<div class="workspace-notice" role="note"><span>ⓘ</span><p><strong>গুরুত্বপূর্ণ:</strong> এটি একটি খসড়া সম্পাদক। AI drafting, auto-save, secure storage ও export এখনো সক্রিয় নয়। আইনি তথ্য যাচাই করে ব্যবহার করুন; এখানে কোনো ব্যক্তিগত/গোপন তথ্য না দেওয়াই শ্রেয়।</p></div>
<div class="workspace-layout">
<section class="panel template-panel"><div class="panel-heading"><div><h2>নথির ধরন</h2><p>একটি প্রাথমিক কাঠামো নির্বাচন করুন</p></div></div><div class="template-list" role="group" aria-label="নথির ধরন নির্বাচন">${Object.keys(draftTemplates).map((type,index)=>`<button class="template-choice ${index===0?"selected":""}" type="button" data-template="${type}" aria-pressed="${index===0?"true":"false"}"><span class="template-symbol">${["CR","GR","FIR","CD","AP","DOC"][index]}</span><span><strong>${type}</strong><small>প্রাথমিক কাঠামো</small></span><b>›</b></button>`).join("")}</div></section>
<section class="panel editor-panel"><div class="editor-top"><div><h2>খসড়া সম্পাদক</h2><p>বাংলা Unicode (UTF-8) • কপি/পেস্ট সমর্থিত</p></div><span class="editor-badge">বাংলা Unicode</span></div>
<label class="field-label" for="draft-title">নথির শিরোনাম</label><input id="draft-title" class="draft-title-input" type="text" value="CR নথি — খসড়া" maxlength="180" autocomplete="off">
<label class="field-label" for="draft-editor">নথির বিষয়বস্তু</label><textarea id="draft-editor" class="draft-editor" rows="16" spellcheck="true" lang="bn" placeholder="এখানে বাংলা Unicode-এ লিখুন…">${draftTemplates["CR নথি"]}</textarea>
<div class="editor-meta"><span id="draft-count" aria-live="polite">শব্দ: 0 • অক্ষর: 0</span><span>এই draft browser session-এ</span></div>
<div class="editor-actions"><button class="workspace-btn secondary" id="draft-reset" type="button">কাঠামো পুনরায় বসান</button><button class="workspace-btn secondary" id="draft-copy" type="button">খসড়া কপি করুন</button><button class="workspace-btn primary" id="draft-ai" type="button" disabled aria-disabled="true" title="AI drafting পরবর্তী ধাপে যুক্ত হবে">✧ AI দিয়ে খসড়া (পরবর্তীতে)</button></div>
<div class="future-ai-note"><span>✧</span><div><strong>AI drafting প্রস্তুতির অবস্থান</strong><p>পরবর্তী ধাপে অনুমোদিত তথ্য থেকে AI draft generation সংযুক্ত হবে। বর্তমানে কোনো model/API চালু নেই এবং এই বোতাম নিষ্ক্রিয়।</p></div></div>
</section></div><footer>BD Legal AI <span>•</span> Unicode বাংলা খসড়া <span>•</span> Preview only</footer></section>`;
activeDraftType="CR নথি";
const editor=document.querySelector("#draft-editor"),title=document.querySelector("#draft-title"),counter=document.querySelector("#draft-count");
function updateCount(){const value=editor.value.trim();const words=value?value.split(/\s+/u).length:0;counter.textContent=`শব্দ: ${words} • অক্ষর: ${editor.value.length}`}
editor.addEventListener("input",updateCount);updateCount();
document.querySelectorAll("[data-template]").forEach(button=>button.addEventListener("click",()=>{activeDraftType=button.dataset.template;document.querySelectorAll("[data-template]").forEach(item=>{const selected=item===button;item.classList.toggle("selected",selected);item.setAttribute("aria-pressed",String(selected))});editor.value=draftTemplates[activeDraftType];title.value=activeDraftType+" — খসড়া";updateCount();showToast(activeDraftType+" কাঠামো বসানো হয়েছে")}));
document.querySelector("#draft-reset").addEventListener("click",()=>{editor.value=draftTemplates[activeDraftType];title.value=activeDraftType+" — খসড়া";updateCount();showToast("নির্বাচিত কাঠামো পুনরায় বসানো হয়েছে")});
document.querySelector("#draft-copy").addEventListener("click",async()=>{const combined=title.value.trim()+"\n\n"+editor.value;try{await navigator.clipboard.writeText(combined);showToast("খসড়া কপি হয়েছে")}catch(error){editor.focus();editor.select();showToast("কপি করতে ব্যর্থ—লেখা নির্বাচন করা হয়েছে, ম্যানুয়ালি কপি করুন") }});
}
function navigate(page){page=syncPage(page);if(page==="new-document"){renderDocumentWorkspace()}else if(page==="dashboard"){pageContent.innerHTML=dashboardMarkup;bindDashboardActions()}else if(page!=="dashboard"){pageContent.innerHTML=`<section class="workspace-page"><div class="workspace-heading"><div><p class="eyebrow">PHASE 1 PLACEHOLDER</p><h1>${pageLabels[page]}</h1><p class="subtitle">এই অংশটি পরবর্তী উন্নয়ন ধাপে তৈরি হবে।</p></div></div><div class="workspace-notice"><span>ⓘ</span><p>এই ফিচারটি এখনো কার্যকর নয়।</p></div><button class="workspace-btn secondary" type="button" data-go="dashboard">ড্যাশবোর্ডে ফিরুন</button></section>`;}closeMenu();if(location.hash!=="#"+page)location.hash=page}
function bindDashboardActions(){document.querySelectorAll("[data-go]").forEach(button=>button.addEventListener("click",()=>navigate(button.dataset.go)))}
document.querySelectorAll(".nav-link[data-page]").forEach(link=>link.addEventListener("click",event=>{event.preventDefault();navigate(link.dataset.page)}));
bindDashboardActions();
document.addEventListener("click",event=>{const go=event.target.closest("[data-go]");if(go&&!go.closest("#sidebar")){navigate(go.dataset.go)}});
menuToggle.addEventListener("click",()=>sidebar.classList.contains("open")?closeMenu({restoreFocus:true}):openMenu());
menuBackdrop.addEventListener("click",()=>closeMenu({restoreFocus:true}));
document.addEventListener("keydown",event=>{if(!sidebar.classList.contains("open"))return;if(event.key==="Escape"){closeMenu({restoreFocus:true});return}if(event.key==="Tab"&&window.matchMedia("(max-width: 720px)").matches){const focusable=[...sidebar.querySelectorAll("a[href],button:not([disabled]),[tabindex]:not([tabindex=\"-1\"])")].filter(element=>element.offsetParent!==null);if(!focusable.length)return;const first=focusable[0],last=focusable[focusable.length-1];if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus()}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus()}}});
window.addEventListener("resize",()=>{if(!window.matchMedia("(max-width: 720px)").matches)closeMenu();else if(!sidebar.classList.contains("open"))sidebar.inert=true});
sidebar.inert=window.matchMedia("(max-width: 720px)").matches;
function applyTheme(theme,{persist=false}={}){const dark=theme==="dark";document.body.classList.toggle("dark",dark);themeToggle.setAttribute("aria-pressed",String(dark));themeToggle.setAttribute("aria-label",dark?"লাইট থিম চালু করুন":"ডার্ক থিম চালু করুন");themeToggle.textContent=dark?"☾":"☼";if(persist){try{localStorage.setItem(themeStorageKey,dark?"dark":"light")}catch(error){showToast("এই ব্রাউজারে থিম সংরক্ষণ করা যায়নি।")}}}
let savedTheme=null;try{savedTheme=localStorage.getItem(themeStorageKey)}catch(error){savedTheme=null}
applyTheme(savedTheme==="dark"?"dark":"light");
themeToggle.addEventListener("click",()=>{const next=document.body.classList.contains("dark")?"light":"dark";applyTheme(next,{persist:true});showToast(next==="dark"?"Dark theme":"Light theme")});
window.addEventListener("hashchange",()=>{const page=location.hash.slice(1);syncPage(page);if(page==="dashboard")pageContent.innerHTML=dashboardMarkup;else if(page==="new-document")renderDocumentWorkspace()});
const initialPage=location.hash.slice(1);syncPage(pageLabels[initialPage]?initialPage:"dashboard");if(initialPage==="new-document")renderDocumentWorkspace();if(!location.hash)history.replaceState(null,"",location.pathname+location.search+"#dashboard");
