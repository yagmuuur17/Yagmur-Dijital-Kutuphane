import { getFavorites, getReadingLists } from "./storage.js";

export function registerSW(){
  if ("serviceWorker" in navigator){
    window.addEventListener("load", async () => {
      try{ await navigator.serviceWorker.register("./service-worker.js"); }
      catch(e){ console.warn("SW register failed:", e); }
    });
  }
}

export function setupInstallPrompt(btn){
  let deferredPrompt = null;
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredPrompt = e;
    if (btn) btn.hidden = false;
  });

  if (!btn) return;
  btn.addEventListener("click", async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    deferredPrompt = null;
    btn.hidden = true;
  });
}

export function updateSidebarBadges(){
  const favCount = Object.keys(getFavorites()).length;
  const lists = getReadingLists();
  const totalListItems = Object.values(lists).reduce((a, arr) => a + (arr?.length || 0), 0);

  const favBadge = document.querySelector("[data-badge='favorites']");
  const listBadge = document.querySelector("[data-badge='lists']");
  if (favBadge) favBadge.textContent = favCount;
  if (listBadge) listBadge.textContent = totalListItems;
}

export function wireSidebarActive(){
  const page = document.body.getAttribute("data-page");
  document.querySelectorAll("[data-nav]").forEach(a => {
    if (a.getAttribute("data-nav") === page) a.classList.add("active");
  });
}

export function offlineBanner(el){
  if (!el) return;
  function refresh(){
    const online = navigator.onLine;
    el.hidden = online;
  }
  window.addEventListener("online", refresh);
  window.addEventListener("offline", refresh);
  refresh();
}

export function initCommon(){
  registerSW();
  wireSidebarActive();
  updateSidebarBadges();
  window.addEventListener("ydk:favsChanged", updateSidebarBadges);
  window.addEventListener("ydk:listsChanged", updateSidebarBadges);
}
