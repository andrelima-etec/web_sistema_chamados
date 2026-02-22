function getBaseUrl(){
  return window.APP_CONFIG?.apiBaseUrl || 'http://localhost:3000';
}
function getToken(){ return localStorage.getItem('token') || ''; }
function setToken(token){ localStorage.setItem('token', token); }
function clearSession(){ localStorage.removeItem('token'); localStorage.removeItem('me'); }
function setMe(me){ localStorage.setItem('me', JSON.stringify(me)); }
function getMe(){
  const raw = localStorage.getItem('me');
  if(!raw) return null;
  try { return JSON.parse(raw); } catch { return null; }
}

async function apiFetch(path, { method='GET', body=null, auth=true } = {}){
  const headers = { 'Accept': 'application/json' };
  if(body !== null) headers['Content-Type'] = 'application/json';
  if(auth){
    const token = getToken();
    if(token) headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${getBaseUrl()}${path}`, {
    method,
    headers,
    body: body !== null ? JSON.stringify(body) : null
  });

  const contentType = res.headers.get('content-type') || '';
  const isJson = contentType.includes('application/json');
  const data = isJson ? await res.json().catch(()=>null) : await res.text().catch(()=>null);

  if(!res.ok){
    const msg = (data && (data.error || data.message || data.detail))
      ? (data.error || data.message || data.detail)
      : `Erro HTTP ${res.status}`;
    const err = new Error(msg);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

function showNotice(el, type, text){
  el.classList.remove('ok','bad','warn','show');
  el.classList.add('show', type);
  el.textContent = text;
}
function hideNotice(el){
  el.classList.remove('show','ok','bad','warn');
  el.textContent = '';
}
function fmtDateTime(dt){
  if(!dt) return '';
  const s = String(dt).replace(' ', 'T');
  const d = new Date(s);
  if(Number.isNaN(d.getTime())) return dt;
  return d.toLocaleString('pt-BR');
}
function statusLabel(s){
  if(s==='A') return 'Aberto';
  if(s==='E') return 'Em andamento';
  if(s==='F') return 'Fechado';
  return s || '';
}
