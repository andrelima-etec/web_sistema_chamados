async function ensureAuthOrRedirect(){
  const token = getToken();
  if(!token){
    window.location.href = 'login.html';
    return;
  }
  try{
    const me = await apiFetch('/me');
    setMe(me);
  }catch(err){
    clearSession();
    window.location.href = 'login.html';
  }
}

function renderNavUser(){
  const me = getMe();
  const el = document.querySelector('[data-user]');
  if(!el) return;
  if(!me){
    el.textContent = 'Desconectado';
    return;
  }
  el.textContent = `${me.nome} • ${me.role}`;
}

function logout(){
  clearSession();
  window.location.href = 'login.html';
}
