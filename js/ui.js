import { coverUrl } from "./openlibrary.js";
import { isFav, toggleFav, addToList, getReadingLists, setReadingStatus, getReadingStatus } from "./storage.js";

export function setStatus(el, { type="info", text="" }){
  if (!el) return;
  const cls = type==="error" ? "border-red-300 bg-red-50 text-red-900"
           : type==="warn" ? "border-amber-300 bg-amber-50 text-amber-900"
           : "border-emerald-300 bg-emerald-50 text-emerald-900";
  el.className = `v-card rounded-2xl p-3 border ${cls}`;
  el.textContent = text;
  el.hidden = !text;
}

export function bookFromSearchDoc(doc){
  
  const workKey = doc.key; 
  return {
    key: workKey,
    title: doc.title ?? "Başlıksız",
    author: (doc.author_name && doc.author_name[0]) ? doc.author_name[0] : "Bilinmiyor",
    authorKeys: doc.author_key || [],
    firstPublishYear: doc.first_publish_year || null,
    editionCount: doc.edition_count || 0,
    coverId: doc.cover_i || null,
    subjects: (doc.subject || []).slice(0, 6)
  };
}

export function renderBookCard(book){
  const fav = isFav(book.key);
  const img = coverUrl(book.coverId, "M");
  const year = book.firstPublishYear ? `• ${book.firstPublishYear}` : "";
  const subj = (book.subjects || []).slice(0,3);

  const wrapper = document.createElement("div");
  wrapper.className = "v-card rounded-3xl p-4 flex gap-4";

  wrapper.innerHTML = `
    <div class="w-20 h-28 rounded-2xl overflow-hidden border" style="border-color: rgba(122,90,58,.22); background: rgba(122,90,58,.06)">
      ${img ? `<img src="${img}" alt="" class="w-full h-full object-cover">` : `<div class="w-full h-full flex items-center justify-center text-xs" style="color:rgba(43,36,30,.55)">Kapak yok</div>`}
    </div>

    <div class="flex-1 min-w-0">
      <div class="flex items-start justify-between gap-3">
        <div class="min-w-0">
          <h3 class="font-semibold text-base leading-snug truncate">${escapeHtml(book.title)}</h3>
          <p class="text-sm" style="color: rgba(43,36,30,.70)">${escapeHtml(book.author)} <span class="opacity-70">${year}</span></p>
        </div>
        <button class="favBtn v-btn-ghost rounded-2xl px-3 py-2 text-sm" aria-label="Favori">
          <span class="favIcon">${fav ? "★" : "☆"}</span>
        </button>
      </div>

      <div class="mt-2 flex flex-wrap gap-2">
        ${subj.map(s => `<span class="v-chip text-xs px-2 py-1 rounded-full">${escapeHtml(s)}</span>`).join("")}
      </div>

      <div class="mt-3 flex flex-wrap gap-2">
        <a class="v-btn rounded-2xl px-3 py-2 text-sm" href="./detail.html?key=${encodeURIComponent(book.key)}">İncele</a>
        <button class="addListBtn v-btn-ghost rounded-2xl px-3 py-2 text-sm">Listeye Ekle</button>

        <select class="statusSel v-input rounded-2xl px-3 py-2 text-sm">
          <option value="">Okuma Durumu</option>
          <option value="to-read">Okunacak</option>
          <option value="reading">Okunuyor</option>
          <option value="done">Okundu</option>
        </select>
      </div>
    </div>
  `;

  
  wrapper.querySelector(".favBtn").addEventListener("click", () => {
    toggleFav(book);
    const icon = wrapper.querySelector(".favIcon");
    icon.textContent = isFav(book.key) ? "★" : "☆";
    window.dispatchEvent(new CustomEvent("ydk:favsChanged"));
  });

  wrapper.querySelector(".addListBtn").addEventListener("click", () => {
    const lists = getReadingLists();
    const listName = Object.keys(lists)[0] || "Okuma Listem";
    addToList(listName, book.key);
    window.dispatchEvent(new CustomEvent("ydk:listsChanged"));
    alert(`"${book.title}" -> "${listName}" listesine eklendi.`);
  });

  const statusMap = getReadingStatus();
  const sel = wrapper.querySelector(".statusSel");
  if (statusMap[book.key]) sel.value = statusMap[book.key];
  sel.addEventListener("change", () => {
    if (!sel.value) return;
    setReadingStatus(book.key, sel.value);
    alert(`Okuma durumu: ${sel.options[sel.selectedIndex].text}`);
  });

  return wrapper;
}

export function renderSkeletonGrid(container, count=6){
  container.innerHTML = "";
  for(let i=0;i<count;i++){
    const s = document.createElement("div");
    s.className = "skeleton h-32";
    container.appendChild(s);
  }
}

function escapeHtml(str){
  return String(str).replace(/[&<>"']/g, m => ({
    "&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#039;"
  }[m]));
}
