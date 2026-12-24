const pageLabels={"dashboard":"ড্যাশবোর্ড","new-document":"নতুন নথি","ai-assistant":"AI সহকারী","training":"Training Center","knowledge":"জ্ঞানভান্ডার","documents":"আমার নথি","history":"ইতিহাস","settings":"সেটিংস"};
const sidebar=document.querySelector("#sidebar"),pageName=document.querySelector("#page-name"),toast=document.querySelector("#toast");
let toastTimer;
function showToast(message){toast.textContent=message;toast.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove("show"),2600)}
function navigate(page){if(!pageLabels[page])page="dashboard";pageName.textContent=pageLabels[page];document.querySelectorAll(".nav-link[data-page]").forEach(link=>link.classList.toggle("active",link.dataset.page===page));if(page!=="dashboard")showToast(pageLabels[page]+" — এই অংশ Phase 1-এ UI placeholder।");sidebar.classList.remove("open");location.hash=page}
document.querySelectorAll("[data-page]").forEach(link=>link.addEventListener("click",event=>{event.preventDefault();navigate(link.dataset.page)}));
document.querySelectorAll("[data-go]").forEach(button=>button.addEventListener("click",()=>navigate(button.dataset.go)));
document.querySelector("#menu-toggle").addEventListener("click",()=>sidebar.classList.toggle("open"));
document.querySelector("#theme-toggle").addEventListener("click",()=>{document.body.classList.toggle("dark");showToast(document.body.classList.contains("dark")?"Dark theme":"Light theme")});
window.addEventListener("hashchange",()=>{const page=location.hash.slice(1);if(pageLabels[page]){pageName.textContent=pageLabels[page];document.querySelectorAll(".nav-link[data-page]").forEach(link=>link.classList.toggle("active",link.dataset.page===page))}});
const initial=location.hash.slice(1);if(pageLabels[initial])navigate(initial);
