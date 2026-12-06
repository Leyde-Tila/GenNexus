# GenNexus — a genética que nos conecta

Trabalho Integrador de Programação II (GEX613) — Ciência da Computação, UFFS. Aplicação web acadêmica de genealogia genética **simulada**, com três entidades CRUD, autenticação e autorização, dashboard dinâmico, filtragem e ordenação. Não é um teste de DNA, não aceita dados genéticos reais para uso científico e não deve ser usado para determinar paternidade ou parentesco real.

## 1. Como executar no VS Code (Windows, Linux ou macOS)

Pré-requisitos: Node.js 20 ou superior (recomendado 22), npm e PostgreSQL instalados e ativos. PgAdmin é opcional.

1. Extraia o ZIP e abra a pasta `GenNexus` no VS Code (a que contém `package.json`).
2. No pgAdmin, conecte ao PostgreSQL, abra o Query Tool no banco `postgres` e execute, **uma única vez**:

   ```sql
   CREATE DATABASE gennexus;
   ```

   Se o banco já existir, não repita o comando. Também é possível criá-lo pela interface do pgAdmin.
3. Abra o terminal do VS Code na pasta do projeto e execute:

   ```bash
   npm install
   npm run configurar
   ```

4. Abra o arquivo `.env` gerado. Edite a senha e, se necessário, as restantes informações conforme a sua instalação. Não altere o segredo JWT gerado aleatoriamente sem necessidade.

   ```dotenv
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=gennexus
   DB_USER=postgres
   DB_PASSWORD=SUA_SENHA_DO_POSTGRES
   ```

   `.env` é local e está no `.gitignore`. Nunca publique as credenciais no GitHub.
5. Crie as tabelas e os dados de demonstração:

   ```bash
   npm run db:init
   npm run demo
   ```

   O primeiro comando executa `gennexus.sql` no banco configurado. O segundo cria 8 contas (1 administrador e 7 usuários comuns), 7 perfis fictícios e 616 marcadores. É opcional, mas recomendado para apresentação. O terminal mostrará a **senha aleatória de demonstração** uma única vez. Guarde-a. Não execute este script num banco de produção: todas as contas demo usam a mesma senha. Uma nova execução preserva as contas e não repete a senha.
6. Inicie o servidor:

   ```bash
   npm start
   ```

   Abra **http://localhost:3001** no navegador (não use Live Server, nem abra o HTML diretamente). O Express serve o frontend e a API na mesma origem. `npm run dev` reinicia o servidor quando o código muda.

### Contas de demonstração

| E-mail | Função |
|---|---|
| `ana@gennexus.test` | Usuária comum, possui perfil de referência |
| `admin@gennexus.test` | Administrador, gerencia contas e vê contagens gerais |
| `joao@gennexus.test` | Usuário comum, pai fictício |
| `rosa@gennexus.test` | Usuária comum, mãe fictícia |
| `mariana@gennexus.test` | Usuária comum, irmã fictícia |
| `carlos@gennexus.test` | Usuário comum, meio-irmão fictício |
| `paulo@gennexus.test` | Usuário comum, primo fictício |
| `isabel@gennexus.test` | Usuária comum, sem parentesco simulado |

A senha aparece na execução inicial de `npm run demo`. Também é possível criar uma conta comum na tela de cadastro. Para uma demonstração limpa, use um banco de testes separado, não apague um banco com dados que queira manter.

### Como demonstrar ao professor

1. Entre como Ana. O dashboard deverá mostrar 1 usuário no escopo pessoal, 1 perfil, 88 marcadores, 6 comparações e 5 possíveis parentes, após a criação da família demo.
2. Abra Correspondências. Selecione o perfil Ana e execute a comparação. Os resultados esperados são 50% (João, Rosa, Mariana), 25% (Carlos), 12,5% (Paulo) e 0% (Isabel). O algoritmo não recebe os nomes de parentesco; calcula os resultados a partir das origens artificiais dos loci.
3. Pesquise um nome, combine com o filtro de parentesco e mude a ordenação por nome ou percentagem. Abra os detalhes por cromossoma.
4. Em Perfis genéticos, crie, edite e exclua um perfil fictício. Em Marcadores, selecione o perfil, crie, edite e exclua marcadores ou importe `exemplos/ana.csv` num perfil vazio. Observe as contagens do dashboard após as alterações.
5. Em Minha conta, edite o seu nome. Saia. Entre como administrador: abra Utilizadores e cadastre, edite, bloqueie ou exclua uma conta de teste. A exclusão da própria conta comum também é permitida. A senha nunca aparece nas listagens.
6. Verifique a responsividade com o modo de dispositivo do navegador. Teste senha incorreta, campos inválidos, marcador duplicado e perfil sem consentimento.

## 2. Arquitetura — referência aula-bd-completa

O projeto segue o padrão de módulos da aula de biblioteca: CommonJS no backend, Express, Sequelize, PostgreSQL, `*.model.js` carregados automaticamente e método `associate`. O frontend usa HTML semântico, CSS externo, JavaScript ES modules e `fetch`.

```text
main.js
src/
  app.js
  config/env.js
  database/connection.js
  database/models/          # Usuario, Perfil, Marcador, Sessao, index
  auth/                     # controller, service, repository, routes
  middlewares/              # autenticar, autorizar
  usuarios/                 # controller, service, repository, routes
  perfis/                   # controller, service, repository, routes
  marcadores/               # controller, service, repository, routes
  correspondencias/         # algoritmo e camadas REST
  dashboard/                # contagens e gráficos
  utils/validacao.js
public/
  index.html                # login e cinco áreas do sistema
  css/style.css
  js/api.js                 # comunicação assíncrona e tratamento HTTP
  js/ui.js                  # utilitários de interface e DOM seguro
  js/main.js                # estado, navegação e funcionalidades
  exemplo.csv
scripts/                    # configurar, inicializar, demo, familia
tests/                      # testes unitários
exemplos/                   # CSVs fictícios
gennexus.sql                # DDL de PostgreSQL
```

Fluxo de uma operação: formulário → `fetch` → rota Express → middleware de autenticação → controller → service (validação, permissão e regra de negócio) → repository (Sequelize) → PostgreSQL → resposta JSON → atualização da interface.

### Modelo relacional

- `usuarios(id, nome, email, senha, role, ativo)` — senha armazenada com bcrypt.
- `perfis_geneticos(id, usuario_id, nome, pais, consentimento, data_cadastro)` — N:1 com usuários.
- `marcadores(id, perfil_id, cromossomo, rsid, posicao, genotipo, origem_a, origem_b)` — N:1 com perfis. Chaves únicas por rsID e por posição/cromossoma em cada perfil.
- `sessoes(id, usuario_id, expira_em)` — N:1 com usuários. JWT aponta para uma sessão revogável.

Exclusões usam `ON DELETE CASCADE` no SQL. As correspondências são **derivadas sob demanda**, sem tabela persistente: evita guardar resultados desatualizados quando um perfil ou marcador muda, ou quando o consentimento é retirado. O dashboard apresenta as contagens das quatro tabelas no escopo permitido e as contagens derivadas. Para o usuário comum, as contagens das entidades são pessoais; para administrador, são globais, sem abrir acesso aos marcadores privados.

## 3. Comparação de dados genéticos — simulação

Os marcadores contêm um rsID fictício, cromossoma 1–22, posição e genótipo (dois caracteres A/C/G/T). O CSV é simples, separado por vírgulas ou ponto e vírgula, sem campos entre aspas. Exemplo:

```csv
cromossomo,rsid,posicao,genotipo,origemA,origemB
1,rs10001,100000,AG,P1,M1
1,rs10002,600000,CT,P2,M2
```

Os rótulos `origemA` e `origemB` representam dois alelos artificiais herdados de fundadores fictícios. Não são extraídos de arquivos de DNA reais. O simulador da família atribui a cada pessoa rótulos de origem por locus. A função `comparar` alinha cromossoma, posição e rsID, ignora a ordem das letras para coincidência de genótipo, conta as origens comuns sem duplicação, e calcula dois valores distintos:

- Coincidência de genótipo = genótipos iguais / loci comparáveis × 100.
- Percentagem de origem partilhada **simulada** = alelos de origem comum / (2 × loci com ambas as origens) × 100.

A segunda medida só é exibida se houver pelo menos 22 loci com origem conhecida, todos os 22 cromossomas representados e cobertura de no mínimo 80% do maior conjunto de marcadores. Cada locus artificial tem o mesmo peso. Estes limiares são escolhas didáticas, não critérios científicos. A classificação de parentesco é heurística: ≥75% perfil muito semelhante; ≥37,5% possível pai/mãe/filho/irmão; ≥18,75% possível avô/neto/tio/sobrinho/meio-irmão; ≥6,25% possível primo de 1º grau; ≥1,5625% possível primo de 2º grau; >0% possível parente distante. Relações diferentes podem compartilhar a mesma média. Não é probabilidade de parentesco. Sem origens artificiais suficientes, exibe apenas similaridade e informa que o grau não pode ser estimado.

Para uma plataforma real seria necessário validar formatos de diferentes empresas, versões do genoma, segmentação IBD, mapas genéticos em cM, qualidade, ancestralidade, privacidade e consentimento legal. Este trabalho não inclui validação científica ou de produção. A importação é limitada a 5.000 marcadores por lote; as comparações são adequadas apenas a bases pequenas de demonstração. O usuário deve utilizar exclusivamente dados sintéticos.

## 4. Rotas REST (Insomnia)

Base URL: `http://localhost:3001/api`. Envie `Content-Type: application/json` em POST e PUT. O login responde com `usuario` e `token`, além de cookie HttpOnly para a sessão web. No Insomnia, pode enviar `Authorization: Bearer TOKEN` ou utilizar o cookie. Não compartilhe tokens.

| Método | Rota | Permissão |
|---|---|---|
| POST | `/auth/registrar` | pública, cria conta comum |
| POST | `/auth/login` | pública |
| GET | `/auth/me` | autenticado |
| POST | `/auth/logout` | autenticado, revoga sessão |
| GET, POST | `/usuarios` | listar própria conta ou todas (admin); criar outras só admin |
| GET, PUT, DELETE | `/usuarios/:id` | próprio usuário ou admin, com restrições |
| GET, POST | `/perfis` | próprios perfis |
| GET, PUT, DELETE | `/perfis/:id` | dono do perfil |
| GET | `/marcadores?perfilId=ID` | dono do perfil |
| POST | `/marcadores` | dono, informe perfilId |
| GET, PUT, DELETE | `/marcadores/:id` | dono |
| POST | `/marcadores/importar` | dono, informe perfilId e array marcadores |
| GET | `/correspondencias?perfilId=ID` | próprio perfil autorizado |
| POST | `/correspondencias/comparar` | próprio perfil autorizado, informe perfilId |
| GET | `/dashboard?perfilId=ID` | autenticado; ID opcional |

Exemplos JSON:

```json
{"email":"ana@gennexus.test","senha":"SENHA_GERADA"}
```

```json
{"nome":"Perfil de teste","pais":"Brasil","consentimento":true}
```

```json
{"perfilId":1,"cromossomo":1,"rsid":"rs90000","posicao":900000,"genotipo":"AG","origemA":"P1","origemB":"M1"}
```

Use os IDs retornados pela API; o ID 1 é apenas exemplo. Consulte `testes-api.http` para mais requisições. Status: 200 sucesso; 201 criado; 204 excluído/logout; 400 dados inválidos; 401 não autenticado; 403 proibido; 404 inexistente/sem acesso; 409 conflito; 413 tamanho excedido; 429 tentativas excessivas; 500 erro interno sem detalhes sensíveis.

## 5. Segurança implementada

JWT assinado HS256 com validade de 8 horas e sessão persistida (logout revoga acesso no banco); cookie HttpOnly, SameSite strict, Secure em produção; hash bcrypt 12; rate limiting no login e cadastro; regras de propriedade no backend; cadastro comum não aceita promoção a admin; SQL parametrizado pelo ORM; validações no cliente e servidor; conteúdo dinâmico inserido com `textContent` (não HTML); CSP e cabeçalhos de segurança; segredos fora do código; respostas sem stack traces. Administradores não conseguem ler marcadores de terceiros pelas rotas CRUD. O consentimento habilita a exibição dos nomes, países e resultados comparativos entre perfis autorizados. Para uso fora de localhost, seria necessário HTTPS, gestão de infraestrutura, análise de risco, proteção adicional de dados, auditoria e testes completos. Não publicar o banco de demonstração na internet.

## 6. Testes e avaliação

```bash
npm test
```

Testes unitários: família simulada, dados insuficientes, ausência de origens, simetria, ordem das letras, não duplicação de alelos, posições distintas, validação de IDs, e-mail, senha e booleanos. O teste não precisa de um PostgreSQL ativo. A integração deve ser verificada localmente depois de instalar as dependências. No ambiente de geração, npm não conseguiu resolver o domínio do registry e não havia PostgreSQL disponível; não foi possível executar o backend real. A tentativa de abrir o frontend em um navegador automatizado também foi bloqueada pelo ambiente; a validação visual e os testes de integração devem ser feitos localmente. A sintaxe de todos os arquivos JavaScript e as referências a IDs HTML foram verificadas.

Checklist conforme o Trabalho Integrador:

- Autenticação e autorização: cadastro, login, logout, dois perfis e restrições no servidor.
- CRUD: usuários, perfis genéticos e marcadores, persistência relacional e SQL.
- Dashboard: contagens e gráficos calculados via API, atualização após as operações.
- Ordenação: múltiplos campos nas quatro telas de consulta; pesquisa e filtros combináveis.
- Responsividade: CSS Grid, Flexbox, media queries e tabelas com rolagem.
- Erros: formulário, sessão, permissão, conflito, falha de rede e erros internos.
- Organização: camadas da aula, JS externo, HTML semântico, módulos ES e nomes camelCase.
- Entrega: subir código (sem `.env`, sem `node_modules`) ao GitHub e criar o relatório PDF no SIGAA com link do repositório e descrição das decisões, facilidades e dificuldades efetivamente encontradas.

O `package.json` usa versões fixas das dependências. `npm install` gera o `package-lock.json`, que deve ser incluído no repositório depois da instalação bem-sucedida. Não há relatório PDF final neste ZIP: deve refletir a execução e os testes realizados pelo estudante e o endereço real do seu GitHub.

## Atualização 1.1 — GenNexus, contactos e conversas

Se já tens o projeto instalado, **preserva a pasta antiga e o ficheiro `.env`**. Para utilizar esta versão, para o servidor (`Ctrl+C`), extrai o ZIP numa pasta nova, copia o `.env` antigo para a pasta nova e confirma `DB_NAME=gennexus` (ou o nome do teu banco existente). Executa `npm install`, `npm run db:init` e `npm start`. O SQL usa `CREATE TABLE IF NOT EXISTS` e acrescenta três tabelas sem apagar as anteriores. Não é necessário executar `npm run demo` novamente. Antes de qualquer atualização, faz um backup no pgAdmin. Não publiques `.env` no GitHub.

- **Contactos**: dados opcionais do próprio utilizador, autorização para chat e autorização separada para mostrar contactos externos. Ambas começam desativadas.
- **Correspondências**: nos resultados sintéticos positivos, os botões Ver contacto e Conversar permitem contactar a outra conta se ambas autorizaram o chat. Contactos externos só são retornados quando o titular autorizou a divulgação. Perfis da mesma conta não podem conversar entre si.
- **Conversas**: mensagens persistidas no PostgreSQL, disponíveis apenas aos dois participantes. Clique em Atualizar para receber novas mensagens; o envio também atualiza a conversa. São mostradas as 200 mensagens mais recentes. Não há WebSocket nem criptografia de ponta a ponta. Não use dados reais sensíveis.
- As permissões são validadas novamente no servidor ao consultar/enviar mensagens ou ver contactos: perfil próprio, perfil remoto ativo, ambos os consentimentos genéticos, correspondência simulada positiva e opt-in das duas contas. Revogar consentimento suspende acesso, mas não apaga mensagens. A exclusão dos perfis/contas remove as conversas associadas por cascata. O administrador não tem permissão especial nas rotas de chat.
- Os e-mails antigos de demonstração e identificadores internos do JWT/cookie permanecem `gennexus` por compatibilidade. O nome visível é GenNexus.

### Testar a comunicação

1. Entre como Ana e abra Contactos. Autorize conversas e, opcionalmente, a partilha dos contactos fictícios. Salve.
2. Saia e entre como João, repita a autorização em Contactos. Volte à Ana (ou abra as duas sessões em navegadores/perfis separados).
3. Em Correspondências, compare Ana e João, clique em Conversar junto do João, escreva uma mensagem e envie.
4. Na conta de João, abra Conversas e clique na conversa da Ana. Atualize e responda. Verifique que ambos recebem as mensagens.
5. Desative a autorização do João. O servidor deve recusar novas consultas/envios dessa conversa. Um terceiro utilizador, inclusive administrador alheio, também não pode aceder pela API.

Novas rotas: `GET/PUT /api/contactos/me`, `GET /api/contactos/correspondencia/:origem/:destino`, `GET/POST /api/conversas`, `GET/POST /api/conversas/:id/mensagens`.

Os testes em `tests/conversas.test.js` usam repositórios em memória e validam as regras de autorização, privacidade e comunicação; a integração real com PostgreSQL precisa ser confirmada no computador de execução.

O dashboard passa a contar também registos de contactos, conversas e mensagens (total agregado para administradores; conversas próprias e mensagens enviadas para utilizadores comuns). Essas contagens não expõem o conteúdo das mensagens.

## Atualização 1.3 — Identidade visual unificada

O vídeo local de DNA foi criado por renderização de uma dupla hélice tridimensional, sem conteúdo externo. A animação ocupa toda a lateral esquerda do login, com reprodução silenciosa em loop e controlo de pausa. O projeto respeita a preferência por movimento reduzido. A paleta do login, menu, dashboard, formulários e chat utiliza azul-marinho, turquesa e verde, inspirados no logótipo GenNexus. Não há iframe ou ligação ao Pinterest. Os ficheiros de vídeo ficam em `public/video`.

### Atualizar uma instalação existente

1. Pare o servidor com Ctrl+C e faça backup dos dados.
2. Extraia a nova versão e copie o `.env` anterior, sem alterar a senha ou chave JWT.
3. Abra a pasta que contém `package.json` no VS Code. Execute `npm install` se necessário.
4. Se ainda não instalou a versão com contactos e chat, execute `npm run db:init`. Caso contrário, a alteração visual não exige alteração na base de dados.
5. Execute `npm start`, abra localhost:3001 e atualize o navegador com Ctrl+F5.

Não execute `npm run demo` novamente se já possui os dados de demonstração. Não publique o `.env` no GitHub.
