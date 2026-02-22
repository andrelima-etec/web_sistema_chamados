document.addEventListener('DOMContentLoaded', async () => {
  const form = document.querySelector('#registerForm');
  const notice = document.querySelector('#notice');
  const roleWrap = document.querySelector('#roleWrap');
  const roleSelect = document.querySelector('#role');

  try{
    const token = getToken();
    if(token){
      const me = await apiFetch('/me');
      setMe(me);
      if(me.role === 'ADMINISTRADOR'){
        roleWrap.style.display = 'block';
      } else {
        roleWrap.style.display = 'none';
        roleSelect.value = 'CLIENTE';
      }
    } else {
      roleWrap.style.display = 'none';
      roleSelect.value = 'CLIENTE';
    }
  }catch{
    roleWrap.style.display = 'none';
    roleSelect.value = 'CLIENTE';
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideNotice(notice);

    const nome = document.querySelector('#nome').value.trim();
    const email = document.querySelector('#email').value.trim();
    const senha = document.querySelector('#senha').value;
    const role = roleSelect.value;

    try{
      const body = { nome, email, senha };
      if(roleWrap.style.display !== 'none'){
        body.role = role;
      }
      const data = await apiFetch('/usuarios', { method:'POST', body, auth:false });
      showNotice(notice, 'ok', `Usuário criado! ID: ${data.id} • Role: ${data.role}. Agora faça login.`);
      form.reset();
      roleSelect.value = 'CLIENTE';
    }catch(err){
      showNotice(notice, 'bad', err.message);
    }
  });
});
