# Frontend Web (HTML/CSS/JS) — Sistema de Chamados

Frontend didático para consumir a API Node.js (Express + MySQL) do sistema de chamados.

## Páginas
- `login.html` — login (POST /login) e validação (GET /me)
- `register.html` — cadastro de usuário (POST /usuarios)
- `tickets.html` — listar/criar tickets e trocar mensagens (rotas de /chamados)

## Configurar URL da API
Na tela de login existe um campo **URL da API**. Ele fica salvo no navegador.

Padrão: `http://localhost:3000`

## Como rodar
Você pode abrir diretamente os arquivos HTML no navegador.

Se o navegador bloquear requisições por CORS, você tem 2 opções:

### Opção A) Habilitar CORS na API (recomendado)
Na sua API Node, instale e habilite CORS:
1) `npm i cors`
2) No `index.js`: `app.use(require('cors')());`

### Opção B) Servir estes arquivos via servidor local
Exemplo com Node:
- `npx serve .` (ou `npx http-server .`)
