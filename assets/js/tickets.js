document.addEventListener('DOMContentLoaded', async () => {
  await ensureAuthOrRedirect();
  renderNavUser();

  const me = getMe();
  const notice = document.querySelector('#notice');

  const statusFilter = document.querySelector('#statusFilter');
  const btnRefresh = document.querySelector('#btnRefresh');
  const tblBody = document.querySelector('#ticketsBody');

  const createForm = document.querySelector('#createTicketForm');
  const assuntoEl = document.querySelector('#assunto');
  const descricaoEl = document.querySelector('#descricao');

  const detailCard = document.querySelector('#detailCard');
  const detailTitle = document.querySelector('#detailTitle');
  const detailMeta = document.querySelector('#detailMeta');
  const messagesWrap = document.querySelector('#messagesWrap');

  const msgForm = document.querySelector('#msgForm');
  const msgText = document.querySelector('#msgText');

  const staffActions = document.querySelector('#staffActions');
  const btnAssumir = document.querySelector('#btnAssumir');
  const statusSelect = document.querySelector('#statusSelect');
  const btnUpdateStatus = document.querySelector('#btnUpdateStatus');

  let currentTicket = null;

  const isStaff = () => (me.role === 'ATENDENTE' || me.role === 'ADMINISTRADOR');

  staffActions.style.display = isStaff() ? 'flex' : 'none';

  async function loadTickets(){
    hideNotice(notice);
    tblBody.innerHTML = '<tr><td colspan="6">Carregando...</td></tr>';
    const qs = statusFilter.value ? `?status=${encodeURIComponent(statusFilter.value)}` : '';
    try{
      const rows = await apiFetch(`/chamados${qs}`);
      if(!rows.length){
        tblBody.innerHTML = '<tr><td colspan="6">Nenhum chamado encontrado.</td></tr>';
        return;
      }
      tblBody.innerHTML = rows.map(r => `
        <tr data-id="${r.id}">
          <td><strong>#${r.id}</strong></td>
          <td><span class="pill ${r.status}">${r.status} • ${statusLabel(r.status)}</span></td>
          <td>${escapeHtml(r.assunto)}</td>
          <td>${r.atendente_id ? r.atendente_id : '<span style="color:var(--muted)">—</span>'}</td>
          <td>${fmtDateTime(r.updated_at)}</td>
          <td><button class="btn small" data-open="${r.id}">Abrir</button></td>
        </tr>
      `).join('');
    }catch(err){
      showNotice(notice, 'bad', err.message);
      tblBody.innerHTML = '<tr><td colspan="6">Erro ao carregar.</td></tr>';
    }
  }

  async function openTicket(id){
    hideNotice(notice);
    detailCard.style.display = 'block';
    detailTitle.textContent = `Chamado #${id}`;
    detailMeta.textContent = 'Carregando...';
    messagesWrap.innerHTML = '';

    try{
      const data = await apiFetch(`/chamados/${id}`);
      currentTicket = data.ticket;

      detailTitle.textContent = `Chamado #${currentTicket.id} — ${currentTicket.assunto}`;
      detailMeta.innerHTML = `
        <span class="pill ${currentTicket.status}">${currentTicket.status} • ${statusLabel(currentTicket.status)}</span>
        <span class="kbd">Cliente: ${currentTicket.cliente_id}</span>
        <span class="kbd">Atendente: ${currentTicket.atendente_id ?? '—'}</span>
        <span class="kbd">Atualizado: ${fmtDateTime(currentTicket.updated_at)}</span>
      `;

      statusSelect.value = currentTicket.status;

      const msgs = data.mensagens || [];
      messagesWrap.innerHTML = msgs.length
        ? msgs.map(m => {
            const who = `${m.usuario_nome} (${m.usuario_role})`;
            return `<div class="message">
              <div class="meta">
                <span><strong>${escapeHtml(who)}</strong></span><span>•</span><span>${fmtDateTime(m.created_at)}</span>
              </div>
              <div class="body">${escapeHtml(m.mensagem)}</div>
            </div>`;
          }).join('')
        : '<p class="footer">Nenhuma mensagem ainda.</p>';

      if(isStaff()){
        btnAssumir.disabled = !!currentTicket.atendente_id || currentTicket.status === 'F';
        btnUpdateStatus.disabled = currentTicket.status === 'F';
      } else {
        btnUpdateStatus.disabled = currentTicket.status === 'F';
      }

      msgText.disabled = currentTicket.status === 'F';
      msgForm.querySelector('button').disabled = currentTicket.status === 'F';
    }catch(err){
      showNotice(notice, 'bad', err.message);
    }
  }

  btnRefresh.addEventListener('click', loadTickets);
  statusFilter.addEventListener('change', loadTickets);

  tblBody.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-open]');
    if(!btn) return;
    openTicket(btn.getAttribute('data-open'));
  });

  createForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideNotice(notice);

    const assunto = assuntoEl.value.trim();
    const descricao = descricaoEl.value.trim();

    try{
      const created = await apiFetch('/chamados', { method:'POST', body:{ assunto, descricao }});
      showNotice(notice, 'ok', `Chamado #${created.id} criado!`);
      createForm.reset();
      await loadTickets();
      await openTicket(created.id);
    }catch(err){
      showNotice(notice, 'bad', err.message);
    }
  });

  msgForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideNotice(notice);

    if(!currentTicket){
      showNotice(notice, 'warn', 'Abra um chamado primeiro.');
      return;
    }

    const mensagem = msgText.value.trim();
    if(!mensagem){
      showNotice(notice, 'warn', 'Digite uma mensagem.');
      return;
    }

    try{
      const resp = await apiFetch(`/chamados/${currentTicket.id}/mensagens`, { method:'POST', body:{ mensagem }});
      msgText.value = '';
      showNotice(notice, 'ok', resp.auto_assumiu ? 'Mensagem enviada e chamado assumido automaticamente.' : 'Mensagem enviada.');
      await openTicket(currentTicket.id);
      await loadTickets();
    }catch(err){
      showNotice(notice, 'bad', err.message);
    }
  });

  btnAssumir.addEventListener('click', async () => {
    hideNotice(notice);
    if(!currentTicket) return;

    try{
      await apiFetch(`/chamados/${currentTicket.id}/assumir`, { method:'PATCH', body:{} });
      showNotice(notice, 'ok', 'Chamado assumido.');
      await openTicket(currentTicket.id);
      await loadTickets();
    }catch(err){
      showNotice(notice, 'bad', err.message);
    }
  });

  btnUpdateStatus.addEventListener('click', async () => {
    hideNotice(notice);
    if(!currentTicket) return;

    const newStatus = statusSelect.value;

    if(!isStaff() && newStatus !== 'F'){
      showNotice(notice, 'warn', 'Como CLIENTE, você só pode fechar (F) o chamado.');
      statusSelect.value = 'F';
      return;
    }

    try{
      await apiFetch(`/chamados/${currentTicket.id}/status`, { method:'PATCH', body:{ status:newStatus } });
      showNotice(notice, 'ok', `Status atualizado para ${newStatus}.`);
      await openTicket(currentTicket.id);
      await loadTickets();
    }catch(err){
      showNotice(notice, 'bad', err.message);
    }
  });

  // status options
  statusSelect.innerHTML = isStaff()
    ? '<option value="A">A • Aberto</option><option value="E">E • Em andamento</option><option value="F">F • Fechado</option>'
    : '<option value="F">F • Fechado</option>';

  detailCard.style.display = 'none';
  await loadTickets();
});

function escapeHtml(s){
  return String(s ?? '')
    .replaceAll('&','&amp;')
    .replaceAll('<','&lt;')
    .replaceAll('>','&gt;')
    .replaceAll('"','&quot;')
    .replaceAll("'","&#039;");
}
