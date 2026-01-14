const KEYS = {
    favorites: "ydk_favorites",
    readingLists: "ydk_reading_lists",     
    readingStatus: "ydk_reading_status",   
    recent: "ydk_recent",                  
    searchHistory: "ydk_search_history"    
  };
  
  function safeJsonParse(s, fallback){
    try { return JSON.parse(s ?? ""); } catch { return fallback; }
  }
  
  export function getStore(key, fallback){
    return safeJsonParse(localStorage.getItem(key), fallback);
  }
  export function setStore(key, val){
    localStorage.setItem(key, JSON.stringify(val));
  }
  
  
  export function getFavorites(){ return getStore(KEYS.favorites, {}); } 
  export function isFav(bookKey){ return !!getFavorites()[bookKey]; }
  export function toggleFav(book){
    const favs = getFavorites();
    if (favs[book.key]) delete favs[book.key];
    else favs[book.key] = book;
    setStore(KEYS.favorites, favs);
    return favs;
  }
  
  
  export function pushRecent(bookKey){
    const list = getStore(KEYS.recent, []);
    const now = Date.now();
    const filtered = list.filter(x => x.key !== bookKey);
    filtered.unshift({ key: bookKey, ts: now });
    setStore(KEYS.recent, filtered.slice(0, 30));
  }
  export function getRecent(){ return getStore(KEYS.recent, []); }
  
  
  export function getReadingStatus(){ return getStore(KEYS.readingStatus, {}); }
  export function setReadingStatus(bookKey, status){
    const map = getReadingStatus();
    map[bookKey] = status;
    setStore(KEYS.readingStatus, map);
  }
  
  
  export function getReadingLists(){
    const lists = getStore(KEYS.readingLists, {});
    if (!lists["Okuma Listem"]) lists["Okuma Listem"] = [];
    if (!lists["Ders/Ödev"]) lists["Ders/Ödev"] = [];
    if (!lists["Favori Klasikler"]) lists["Favori Klasikler"] = [];
    setStore(KEYS.readingLists, lists);
    return lists;
  }
  export function addToList(listName, bookKey){
    const lists = getReadingLists();
    if (!lists[listName]) lists[listName] = [];
    if (!lists[listName].includes(bookKey)) lists[listName].unshift(bookKey);
    setStore(KEYS.readingLists, lists);
    return lists;
  }
  export function removeFromList(listName, bookKey){
    const lists = getReadingLists();
    lists[listName] = (lists[listName] || []).filter(k => k !== bookKey);
    setStore(KEYS.readingLists, lists);
    return lists;
  }
  
  
  export function pushSearchHistory(q){
    const list = getStore(KEYS.searchHistory, []);
    const now = Date.now();
    const trimmed = (q || "").trim();
    if (!trimmed) return;
    const filtered = list.filter(x => x.q.toLowerCase() !== trimmed.toLowerCase());
    filtered.unshift({ q: trimmed, ts: now });
    setStore(KEYS.searchHistory, filtered.slice(0, 20));
  }
  export function getSearchHistory(){ return getStore(KEYS.searchHistory, []); }
  
  export function getSuggestionQuery(){
    const hist = getSearchHistory();
    
    return hist[0]?.q || "computer science";
  }
  