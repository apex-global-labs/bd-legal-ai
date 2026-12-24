const pageLabels={"dashboard":"ড্যাশবোর্ড","new-document":"নতুন নথি","ai-assistant":"AI সহকারী","training":"Training Center","knowledge":"জ্ঞানভান্ডার","documents":"আমার নথি","history":"ইতিহাস","settings":"সেটিংস"};
const sidebar=document.querySelector("#sidebar");
const pageName=document.querySelector("#page-name");
const toast=document.querySelector("#toast");
const menuToggle=document.querySelector("#menu-toggle");
const menuBackdrop=document.querySelector("#sidebar-backdrop");
const themeToggle=document.querySelector("#theme-toggle");
const themeStorageKey="bd-legal-ai-theme";
let toastTimer;
function showToast(message){toast.textContent=message;toast.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove("show"),2600)}
function syncPage(page){if(!pageLabels[page])page="dashboard";pageName.textContent=pageLabels[page];document.querySelectorAll(".nav-link[data-page]").forEach(link=>{const active=link.dataset.page===page;link.classList.toggle("active",active);if(active)link.setAttribute("aria-current","page");else link.removeAttribute("aria-current")});return page}
function closeMenu({restoreFocus=false}={}){sidebar.classList.remove("open");sidebar.inert=window.matchMedia("(max-width: 720px)").matches;menuToggle.setAttribute("aria-expanded","false");menuToggle.setAttribute("aria-label","মেনু খুলুন");menuBackdrop.hidden=true;if(restoreFocus&&window.matchMedia("(max-width: 720px)").matches)menuToggle.focus()}
function openMenu(){sidebar.inert=false;sidebar.classList.add("open");menuToggle.setAttribute("aria-expanded","true");menuToggle.setAttribute("aria-label","মেনু বন্ধ করুন");menuBackdrop.hidden=false;sidebar.querySelector(".brand")?.focus()}
function navigate(page){page=syncPage(page);if(page!=="dashboard")showToast(pageLabels[page]+" — এই অংশ Phase 1-এ UI placeholder।");closeMenu();if(location.hash!=="#"+page)location.hash=page}
document.querySelectorAll(".nav-link[data-page]").forEach(link=>link.addEventListener("click",event=>{event.preventDefault();navigate(link.dataset.page)}));
document.querySelectorAll("[data-go]").forEach(button=>button.addEventListener("click",()=>navigate(button.dataset.go)));
menuToggle.addEventListener("click",()=>sidebar.classList.contains("open")?closeMenu({restoreFocus:true}):openMenu());
menuBackdrop.addEventListener("click",()=>closeMenu({restoreFocus:true}));
document.addEventListener("keydown",event=>{if(!sidebar.classList.contains("open"))return;if(event.key==="Escape"){closeMenu({restoreFocus:true});return}if(event.key==="Tab"&&window.matchMedia("(max-width: 720px)").matches){const focusable=[...sidebar.querySelectorAll("a[href],button:not([disabled]),[tabindex]:not([tabindex=\"-1\"])")].filter(element=>element.offsetParent!==null);if(!focusable.length)return;const first=focusable[0],last=focusable[focusable.length-1];if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus()}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus()}}});
window.addEventListener("resize",()=>{if(!window.matchMedia("(max-width: 720px)").matches)closeMenu();else if(!sidebar.classList.contains("open"))sidebar.inert=true});
sidebar.inert=window.matchMedia("(max-width: 720px)").matches;
function applyTheme(theme,{persist=false}={}){const dark=theme==="dark";document.body.classList.toggle("dark",dark);themeToggle.setAttribute("aria-pressed",String(dark));themeToggle.setAttribute("aria-label",dark?"লাইট থিম চালু করুন":"ডার্ক থিম চালু করুন");themeToggle.textContent=dark?"☾":"☼";if(persist){try{localStorage.setItem(themeStorageKey,dark?"dark":"light")}catch(error){showToast("এই ব্রাউজারে থিম সংরক্ষণ করা যায়নি।")}}}
let savedTheme=null;try{savedTheme=localStorage.getItem(themeStorageKey)}catch(error){savedTheme=null}
applyTheme(savedTheme==="dark"?"dark":"light");
themeToggle.addEventListener("click",()=>{const next=document.body.classList.contains("dark")?"light":"dark";applyTheme(next,{persist:true});showToast(next==="dark"?"Dark theme":"Light theme")});
window.addEventListener("hashchange",()=>syncPage(location.hash.slice(1)));
const initialPage=location.hash.slice(1);syncPage(pageLabels[initialPage]?initialPage:"dashboard");if(!location.hash)history.replaceState(null,"",location.pathname+location.search+"#dashboard");
