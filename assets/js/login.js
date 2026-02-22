document.addEventListener('DOMContentLoaded', () => {
  const form = document.querySelector('#loginForm');
  const notice = document.querySelector('#notice');
  const baseUrlInput = document.querySelector('#apiBaseUrl');

  baseUrlInput.value = localStorage.getItem('apiBaseUrl') || window.APP_CONFIG.apiBaseUrl;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideNotice(notice);

    const email = document.querySelector('#email').value.trim();
    const senha = document.querySelector('#senha').value;

    localStorage.setItem('apiBaseUrl', baseUrlInput.value.trim() || window.APP_CONFIG.apiBaseUrl);
    window.APP_CONFIG.apiBaseUrl = localStorage.getItem('apiBaseUrl');

    try{
      const data = await apiFetch('/login', { method:'POST', body:{ email, senha }, auth:false });
      setToken(data.token);

      const me = await apiFetch('/me');
      setMe(me);

      window.location.href = 'tickets.html';
    }catch(err){
      showNotice(notice, 'bad', err.message);
    }
  });
});
