const API_BASE = "https://openlibrary.org";

async function fetchJson(url, { timeoutMs = 9000 } = {}){
  const ctrl = new AbortController();
  const id = setTimeout(() => ctrl.abort(), timeoutMs);
  try{
    const res = await fetch(url, { signal: ctrl.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally{
    clearTimeout(id);
  }
}

export function coverUrl(coverId, size="M"){
  if (!coverId) return "";
  return `https://covers.openlibrary.org/b/id/${coverId}-${size}.jpg`;
}


export async function searchBooks({ q, limit = 24, page = 1 }){
  const url = `${API_BASE}/search.json?q=${encodeURIComponent(q)}&limit=${limit}&page=${page}`;
  return await fetchJson(url);
}


export async function subjectBooks({ subject, limit = 24 }){
  const url = `${API_BASE}/subjects/${encodeURIComponent(subject)}.json?limit=${limit}`;
  return await fetchJson(url);
}


export async function workDetails(workKey){
  const key = workKey.startsWith("/works/") ? workKey : `/works/${workKey}`;
  const url = `${API_BASE}${key}.json`;
  return await fetchJson(url);
}


export async function authorDetails(authorKey){
  const key = authorKey.startsWith("/authors/") ? authorKey : `/authors/${authorKey}`;
  const url = `${API_BASE}${key}.json`;
  return await fetchJson(url);
}


export async function loadSample(){
  const res = await fetch("./data/sample.json");
  return await res.json();
}

export async function safeSearchOrSample(args){
  try{
    const data = await searchBooks(args);
    return { data, usingSample:false };
  }catch(e){
    const data = await loadSample();
    return { data, usingSample:true, error: String(e) };
  }
}
