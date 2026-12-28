import { Router } from 'express';

export const docsRouter = Router();

const usageGuideHtml = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Guia de Uso — Productivity Backend</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; line-height: 1.6; max-width: 920px; margin: 40px auto; padding: 0 20px; color: #1f2937; }
    h1, h2, h3 { color: #111827; }
    code, pre { background: #f3f4f6; border-radius: 6px; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }
    code { padding: 2px 6px; }
    pre { padding: 14px; overflow-x: auto; border: 1px solid #e5e7eb; }
    table { width: 100%; border-collapse: collapse; margin: 16px 0; }
    th, td { border: 1px solid #d1d5db; padding: 10px; text-align: left; }
    th { background: #f9fafb; }
    .note { background: #eff6ff; border-left: 4px solid #2563eb; padding: 12px 16px; border-radius: 4px; }
  </style>
</head>
<body>
  <h1>Productivity Backend (Node.js + Express + PostgreSQL)</h1>
  <p>Guia completo para instalar, configurar, executar e consumir a API de gerenciamento de tarefas.</p>

  <div class="note">
    <strong>Escopo:</strong> Este serviço expõe exclusivamente endpoints REST JSON e esta documentação em HTML. Não há interface front-end acoplada.
  </div>

  <h2>1. Requisitos no Debian Linux</h2>
  <ul>
    <li>Node.js LTS (v20+ ou v22+) e npm</li>
    <li>PostgreSQL ativo (local ou via Docker)</li>
    <li>VS Code com extensão REST Client ou <code>curl</code></li>
  </ul>

  <h2>2. Instalação e Banco de Dados</h2>
  <pre><code>cp .env.example .env
npm install
psql "$DATABASE_URL" -f sql/001_create_tasks.sql
npm run dev</code></pre>

  <h2>3. Modelo de Dados</h2>
  <table>
    <thead>
      <tr><th>Campo</th><th>Tipo</th><th>Regras</th></tr>
    </thead>
    <tbody>
      <tr><td><code>id</code></td><td>UUID</td><td>Gerado automaticamente</td></tr>
      <tr><td><code>name</code></td><td>string</td><td>Obrigatório, 1 a 160 caracteres</td></tr>
      <tr><td><code>description</code></td><td>string | null</td><td>Opcional, até 4000 caracteres</td></tr>
      <tr><td><code>completed</code></td><td>boolean</td><td>Padrão <code>false</code></td></tr>
      <tr><td><code>created_at</code></td><td>timestamp</td><td>Gerado automaticamente</td></tr>
      <tr><td><code>updated_at</code></td><td>timestamp</td><td>Atualizado via trigger no PostgreSQL</td></tr>
    </tbody>
  </table>

  <h2>4. Endpoints da API</h2>
  <table>
    <thead>
      <tr><th>Método</th><th>Rota</th><th>Descrição</th></tr>
    </thead>
    <tbody>
      <tr><td><code>GET</code></td><td><code>/health</code></td><td>Verifica saúde da API e conectividade com PostgreSQL</td></tr>
      <tr><td><code>GET</code></td><td><code>/docs</code></td><td>Esta página de documentação detalhada</td></tr>
      <tr><td><code>POST</code></td><td><code>/api/tasks</code></td><td>Cria uma nova tarefa (<code>name</code> obrigatório, <code>description</code> opcional)</td></tr>
      <tr><td><code>GET</code></td><td><code>/api/tasks</code></td><td>Lista tarefas com filtros (<code>completed</code>, <code>search</code>, <code>limit</code>, <code>offset</code>)</td></tr>
      <tr><td><code>GET</code></td><td><code>/api/tasks/:id</code></td><td>Busca uma tarefa específica por UUID</td></tr>
      <tr><td><code>PATCH</code> / <code>PUT</code></td><td><code>/api/tasks/:id</code></td><td>Edita nome, descrição ou status de conclusão</td></tr>
      <tr><td><code>DELETE</code></td><td><code>/api/tasks/:id</code></td><td>Remove uma tarefa permanentemente</td></tr>
    </tbody>
  </table>

  <h2>5. Exemplos Práticos com <code>curl</code></h2>
  <h3>Criar tarefa</h3>
  <pre><code>curl -X POST http://localhost:3000/api/tasks \\
  -H "Content-Type: application/json" \\
  -d '{"name":"Revisar BIPs","description":"Ler notas técnicas da semana"}'</code></pre>

  <h3>Listar tarefas (com busca e paginação)</h3>
  <pre><code>curl "http://localhost:3000/api/tasks?completed=false&search=BIPs&limit=20&offset=0"</code></pre>

  <h3>Editar tarefa</h3>
  <pre><code>curl -X PATCH http://localhost:3000/api/tasks/<UUID> \\
  -H "Content-Type: application/json" \\
  -d '{"completed":true}'</code></pre>

  <h3>Excluir tarefa</h3>
  <pre><code>curl -X DELETE http://localhost:3000/api/tasks/<UUID></code></pre>

  <h2>6. Códigos de Resposta</h2>
  <ul>
    <li><code>200 OK</code>: consulta ou atualização bem-sucedida.</li>
    <li><code>201 Created</code>: tarefa criada.</li>
    <li><code>204 No Content</code>: tarefa excluída.</li>
    <li><code>400 Bad Request</code>: payload inválido ou UUID malformado (erros detalhados pelo Zod).</li>
    <li><code>404 Not Found</code>: tarefa inexistente.</li>
    <li><code>500 Internal Server Error</code>: falha inesperada no servidor ou banco.</li>
  </ul>
</body>
</html>`;

docsRouter.get('/', (_req, res) => {
    res.redirect(302, '/docs');
});

docsRouter.get('/docs', (_req, res) => {
    res.type('html').status(200).send(usageGuideHtml);
});
