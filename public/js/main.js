import { api } from './api.js';
import { criarComunicacao } from './comunicacao.js';
import { $, el, avisar, botao, linha, vazio, tag, opcoes, dadosForm, normal, percentual, barra } from './ui.js';
const estado = { usuario: null, pagina: 'dashboard', perfis: [], marcadores: [], usuarios: [], correspondencias: [], cadastro: false, versao: 0 };
const titulos = { dashboard: 'Visão geral', perfis: 'Perfis genéticos', marcadores: 'Marcadores genéticos', correspondencias: 'Correspondências', usuarios: 'Utilizadores', contactos: 'Contactos', conversas: 'Conversas' };
function executar(fn) { return async (...args) => { try { await fn(...args); } catch (e) { if (e.status === 401 && estado.usuario) { mostrarEntrada(); avisar('Sessão encerrada. Faça login novamente.', true); } else avisar(e.message, true); } }; }
function ouvir(id, evento, fn) { $(id).addEventListener(evento, executar(fn)); }
function mostrarEntrada() { comunicacao.limpar(); estado.versao++; estado.usuario = null; estado.perfis = []; estado.marcadores = []; estado.usuarios = []; estado.correspondencias = []; $('sistema').hidden = true; $('entrada').hidden = false; document.querySelectorAll('#sistema tbody,#stats,#grafico,#listaCorrespondencias').forEach(n => n.replaceChildren()); document.querySelectorAll('#sistema form').forEach(f => f.reset()); document.querySelectorAll('#sistema .panel[id^="painel"]').forEach(n => n.hidden = true); $('loginForm').reset(); }
async function entrar(usuario) { estado.usuario = usuario; estado.versao++; $('entrada').hidden = true; $('sistema').hidden = false; $('nomeConta').textContent = usuario.nome; $('avatar').textContent = usuario.nome.slice(0, 1).toUpperCase(); $('papelConta').textContent = usuario.role === 'admin' ? 'Administrador' : 'Utilizador comum'; $('menuConta').textContent = usuario.role === 'admin' ? 'Utilizadores' : 'Minha conta'; $('tituloUsuarios').textContent = $('menuConta').textContent; $('novoUsuario').hidden = usuario.role !== 'admin'; $('saudacao').textContent = 'Olá, ' + usuario.nome.split(' ')[0] + '!'; $('escopoDashboard').textContent = usuario.role === 'admin' ? 'Contagens gerais do sistema; correspondências apenas dos seus perfis.' : 'Contagens dos seus próprios registos.'; await navegar('dashboard'); }
async function navegar(pagina) { comunicacao.limpar(); estado.pagina = pagina; document.querySelectorAll('.page').forEach(p => p.hidden = p.id !== 'page-' + pagina); document.querySelectorAll('.nav[data-page]').forEach(b => b.classList.toggle('active', b.dataset.page === pagina)); $('pageTitle').textContent = pagina === 'usuarios' ? $('menuConta').textContent : titulos[pagina]; $('breadcrumb').textContent = $('pageTitle').textContent.toUpperCase(); document.querySelector('.sidebar').classList.remove('open'); $('menuMobile').setAttribute('aria-expanded', 'false'); for (const id of ['painelPerfil', 'painelMarcador', 'painelUsuario']) $(id).hidden = true; await carregarPerfis(); if (pagina === 'dashboard') await dashboard(); if (pagina === 'perfis') renderPerfis(); if (pagina === 'marcadores') await carregarMarcadores(); if (pagina === 'correspondencias') await carregarCorrespondencias(false); if (pagina === 'usuarios') await carregarUsuarios(); if (pagina === 'contactos') await comunicacao.carregarContactos(); if (pagina === 'conversas') await comunicacao.carregarConversas(); }
async function carregarPerfis() { estado.perfis = await api('/perfis'); for (const id of ['perfilDashboard', 'perfilMarcadores', 'perfilComparar']) opcoes($(id), estado.perfis, $(id).value); }
async function dashboard() { const id = $('perfilDashboard').value; const d = await api('/dashboard' + (id ? '?perfilId=' + id : '')); const items = [['Utilizadores', d.usuarios], ['Contas ativas', d.ativos], ['Perfis genéticos', d.perfis], ['Marcadores', d.marcadores], ['Sessões ativas', d.sessoes], ['Contactos cadastrados', d.contactos], ['Conversas', d.conversas], [estado.usuario.role === 'admin' ? 'Mensagens (total)' : 'Mensagens enviadas', d.mensagens], ['Perfis comparados', d.comparados], ['Correspondências', d.correspondencias], ['Parentes próximos', d.proximos]]; $('stats').replaceChildren(...items.map(([t, v]) => { const c = el('article', undefined, 'stat'); c.append(el('small', t), el('strong', v)); return c; })); const max = Math.max(1, ...d.grupos.map(x => x.total)); $('grafico').replaceChildren(...d.grupos.map(g => { const r = el('div', undefined, 'chart-line'); r.append(el('span', g.nome), barra(g.total, max), el('strong', g.total)); return r; })); }
async function aposAlteracao() { await carregarPerfis(); if (estado.pagina === 'perfis') renderPerfis(); if (estado.pagina === 'marcadores') await carregarMarcadores(); if (estado.pagina === 'usuarios') await carregarUsuarios(); await dashboard(); }
function acoes(editar, excluir) { const d = el('div', undefined, 'actions'); d.append(botao('Editar', executar(editar))); if (excluir) d.append(botao('Excluir', executar(excluir), 'danger')); return d; }
function renderPerfis() { const q = normal($('buscaPerfis').value), ord = $('ordemPerfis').value; const dados = estado.perfis.filter(p => normal(p.nome + ' ' + p.pais).includes(q)).sort((a, b) => ord === 'data' ? new Date(b.dataCadastro) - new Date(a.dataCadastro) : a[ord].localeCompare(b[ord], 'pt-BR')); const t = $('listaPerfis'); if (!dados.length) return vazio(t, 5, 'Nenhum perfil encontrado. Cadastre um novo perfil.'); t.replaceChildren(...dados.map(p => linha([p.nome, p.pais, tag(p.consentimento ? 'Autorizado' : 'Privado', p.consentimento), new Date(p.dataCadastro).toLocaleDateString('pt-BR'), acoes(() => abrirPerfil(p), async () => { if (confirm('Excluir este perfil e todos os seus marcadores?')) { await api('/perfis/' + p.id, 'DELETE'); avisar('Perfil excluído.'); await aposAlteracao(); } })]))); }
function abrirPerfil(p = {}) { const f = $('perfilForm'); f.reset(); f.elements.id.value = p.id ?? ''; f.elements.nome.value = p.nome ?? ''; f.elements.pais.value = p.pais ?? ''; f.elements.consentimento.checked = p.consentimento ?? false; $('tituloPerfil').textContent = p.id ? 'Editar perfil' : 'Novo perfil'; $('painelPerfil').hidden = false; f.elements.nome.focus(); }
async function carregarMarcadores() { const id = $('perfilMarcadores').value; estado.marcadores = id ? await api('/marcadores?perfilId=' + id) : []; renderMarcadores(); }
function renderMarcadores() { const q = normal($('buscaMarcadores').value), cr = $('filtroCromossomo').value, ord = $('ordemMarcadores').value; const dados = estado.marcadores.filter(m => normal(m.rsid + ' ' + m.genotipo).includes(q) && (!cr || String(m.cromossomo) === cr)).sort((a, b) => ord === 'posicao' ? a.cromossomo - b.cromossomo || a.posicao - b.posicao : a[ord].localeCompare(b[ord])); $('totalMarcadores').textContent = `${dados.length} de ${estado.marcadores.length} marcadores`; const t = $('listaMarcadores'); if (!dados.length) return vazio(t, 6, 'Nenhum marcador encontrado. Cadastre ou importe um CSV.'); t.replaceChildren(...dados.map(m => linha([m.cromossomo, m.rsid, m.posicao, m.genotipo, [m.origemA, m.origemB].filter(Boolean).join(' / ') || '—', acoes(() => abrirMarcador(m), async () => { if (confirm('Excluir este marcador?')) { await api('/marcadores/' + m.id, 'DELETE'); avisar('Marcador excluído.'); await aposAlteracao(); } })]))); }
function abrirMarcador(m = {}) { if (!$('perfilMarcadores').value) throw Error('Cadastre e selecione um perfil antes.'); const f = $('marcadorForm'); f.reset(); for (const k of ['id', 'cromossomo', 'rsid', 'posicao', 'genotipo', 'origemA', 'origemB']) f.elements[k].value = m[k] ?? ''; $('tituloMarcador').textContent = m.id ? 'Editar marcador' : 'Novo marcador'; $('painelMarcador').hidden = false; f.elements.cromossomo.focus(); }
function lerCsv(texto) { const linhas = texto.replace(/^\uFEFF/, '').trim().split(/\r?\n/).filter(l => l.trim()); if (linhas.length < 2) throw Error('CSV vazio.'); const sep = linhas[0].includes(';') ? ';' : ','; const campos = linhas.shift().split(sep).map(s => s.trim()); const obrigatorios = ['cromossomo', 'rsid', 'posicao', 'genotipo']; if (!obrigatorios.every(x => campos.includes(x))) throw Error('Cabeçalho inválido. Utilize o CSV de exemplo.'); if (linhas.length > 5000) throw Error('Limite de 5.000 marcadores por importação.'); return linhas.map((l, i) => { const vals = l.split(sep).map(s => s.trim()); if (vals.length !== campos.length) throw Error(`Linha ${i + 2}: número de campos incorreto.`); return Object.fromEntries(campos.map((c, j) => [c, vals[j]])); }); }
async function carregarCorrespondencias(explicito) { const id = $('perfilComparar').value, p = estado.perfis.find(p => String(p.id) === id); estado.correspondencias = []; if (!p?.consentimento) { renderCorrespondencias(); if (explicito) throw Error('Selecione um perfil com consentimento autorizado.'); return; } estado.correspondencias = await api(explicito ? '/correspondencias/comparar' : '/correspondencias?perfilId=' + id, explicito ? 'POST' : 'GET', explicito ? { perfilId: id } : undefined); renderCorrespondencias(); if (explicito) avisar('Comparação concluída.'); }
function renderCorrespondencias() { const q = normal($('buscaCorrespondencias').value), f = $('filtroCorrespondencias').value, ord = $('ordemCorrespondencias').value; const dados = estado.correspondencias.filter(r => { const p = r.percentagem; return normal(r.nome + ' ' + r.pais).includes(q) && (f === 'todos' || f === 'parentes' && p > 0 || f === 'proximos' && p >= 18.75 || f === 'primos' && p >= 1.5625 && p < 18.75 || f === 'distantes' && p > 0 && p < 1.5625 || f === 'sem' && p === 0 || f === 'insuficientes' && p === null); }).sort((a, b) => ord === 'nome' || ord === 'pais' ? a[ord].localeCompare(b[ord], 'pt-BR') : a.percentagem === null ? b.percentagem === null ? 0 : 1 : b.percentagem === null ? -1 : ord === 'menor' ? a.percentagem - b.percentagem : b.percentagem - a.percentagem); $('totalCorrespondencias').textContent = `${dados.length} de ${estado.correspondencias.length} comparações · ${estado.correspondencias.filter(r => r.percentagem > 0).length} possíveis parentes`; const lista = $('listaCorrespondencias'); lista.replaceChildren(); if (!dados.length) { lista.append(el('p', 'Nenhum resultado. Autorize um perfil e compare com outros perfis cadastrados.', 'empty')); return; } for (const r of dados) { const c = el('article', undefined, 'match'), head = el('div', undefined, 'match-head'), nome = el('div'); nome.append(el('h3', r.nome), el('p', r.pais + ' · ' + r.parentesco, 'muted')); head.append(nome, el('span', percentual(r.percentagem), 'percent')); c.append(head); if (r.percentagem !== null) c.append(barra(r.percentagem)); c.append(el('p', `${r.comparaveis} loci comparáveis · Coincidência de genótipos: ${percentual(r.similaridade)} · Cobertura de origens: ${r.cobertura}%`, 'match-detail')); const detalhes = el('details'); detalhes.append(el('summary', 'Ver comparação por cromossoma')); const grid = el('div', undefined, 'chr-grid'); for (const cr of r.cromossomos) { const row = el('div', undefined, 'chr-row'); row.append(el('span', cr.numero), barra(cr.percentagem ?? 0), el('span', percentual(cr.percentagem))); grid.append(row); } detalhes.append(grid); c.append(detalhes); if (r.percentagem > 0) comunicacao.acoesCorrespondencia(c, $('perfilComparar').value, r); lista.append(c); } }
async function carregarUsuarios() { estado.usuarios = await api('/usuarios'); renderUsuarios(); }
// Pesquisa e ordenação dos utilizadores.
function normalizarPesquisa(valor) {
    return normal(valor).normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
}

function renderUsuarios() {
    const pesquisa = normalizarPesquisa($('buscaUsuarios').value);
    const ordem = $('ordemUsuarios').value === 'email' ? 'email' : 'nome';
    const dados = estado.usuarios.filter(u =>
        normalizarPesquisa(u.nome + ' ' + u.email).includes(pesquisa)
    ).sort((a, b) => String(a[ordem]).localeCompare(String(b[ordem]), 'pt-BR'));
    const tabela = $('listaUsuarios');
    if (!dados.length) return vazio(tabela, 5, 'Nenhum utilizador encontrado.');
    tabela.replaceChildren(...dados.map(u => linha([
        u.nome, u.email, u.role === 'admin' ? 'Administrador' : 'Comum',
        tag(u.ativo ? 'Ativo' : 'Bloqueado', u.ativo),
        acoes(() => abrirUsuario(u), u.role === 'admin' ? null : async () => {
            if (!confirm('Excluir esta conta e seus dados? Esta operação é irreversível.')) return;
            await api('/usuarios/' + u.id, 'DELETE');
            if (u.id === estado.usuario.id) {
                mostrarEntrada();
                avisar('Conta excluída.');
            } else {
                avisar('Utilizador excluído.');
                await aposAlteracao();
            }
        })
    ])));
}

// Abre o formulário tanto para cadastro como para edição.
function abrirUsuario(u = {}) {
    if (!u.id && estado.usuario.role !== 'admin') {
        throw Error('Apenas o administrador pode cadastrar outras contas.');
    }
    const formulario = $('usuarioForm');
    formulario.reset();
    formulario.elements.namedItem('id').value = u.id ?? '';
    formulario.elements.namedItem('nome').value = u.nome ?? '';
    formulario.elements.namedItem('email').value = u.email ?? '';
    const senha = formulario.elements.namedItem('senha');
    senha.value = '';
    senha.required = !u.id;
    senha.placeholder = u.id ? 'Deixe vazia para manter' : 'Mínimo de 8 caracteres';
    const ativo = formulario.elements.namedItem('ativo');
    ativo.checked = u.ativo ?? true;
    const podeAlterarEstado = estado.usuario.role === 'admin' && !!u.id &&
        u.id !== estado.usuario.id && u.role !== 'admin';
    $('campoAtivo').hidden = !podeAlterarEstado;
    ativo.disabled = !podeAlterarEstado;
    $('tituloUsuarioForm').textContent = u.id ? 'Editar utilizador' : 'Novo utilizador';
    $('painelUsuario').hidden = false;
    $('painelUsuario').scrollIntoView({ block: 'start' });
    formulario.elements.namedItem('nome').focus();
}

ouvir('trocarAuth', 'click', () => { estado.cadastro = !estado.cadastro; $('loginForm').hidden = estado.cadastro; $('cadastroForm').hidden = !estado.cadastro; $('authTitulo').textContent = estado.cadastro ? 'Crie sua conta' : 'Entre na sua conta'; $('authSubtitulo').textContent = estado.cadastro ? 'Comece a explorar a genealogia digital.' : 'Acesse seu painel e explore suas conexões.'; $('trocarAuth').textContent = estado.cadastro ? 'Entrar' : 'Cadastre-se'; $('authSwitch').firstChild.textContent = estado.cadastro ? 'Já tem conta? ' : 'Ainda não tem conta? '; });
ouvir('loginForm', 'submit', async e => { e.preventDefault(); const b = e.submitter; b.disabled = true; try { const r = await api('/auth/login', 'POST', dadosForm(e.target)); await entrar(r.usuario); } finally { b.disabled = false; } });
ouvir('cadastroForm', 'submit', async e => { e.preventDefault(); const b = e.submitter; b.disabled = true; try { const d = dadosForm(e.target); await api('/auth/registrar', 'POST', d); e.target.reset(); $('trocarAuth').click(); $('loginForm').elements.email.value = d.email; avisar('Conta criada. Faça login.'); } finally { b.disabled = false; } });
ouvir('sair', 'click', async () => { await api('/auth/logout', 'POST'); mostrarEntrada(); avisar('Sessão encerrada.'); });
ouvir('menuMobile', 'click', () => { const aberto = document.querySelector('.sidebar').classList.toggle('open'); $('menuMobile').setAttribute('aria-expanded', String(aberto)); });
document.querySelectorAll('[data-page],[data-go]').forEach(b => b.addEventListener('click', executar(() => navegar(b.dataset.page || b.dataset.go)))); document.querySelectorAll('[data-cancel]').forEach(b => b.addEventListener('click', () => $(b.dataset.cancel).hidden = true));
ouvir('atualizarDashboard', 'click', async () => { await carregarPerfis(); await dashboard(); avisar('Dashboard atualizado.'); }); ouvir('perfilDashboard', 'change', dashboard);
ouvir('novoPerfil', 'click', () => abrirPerfil()); ouvir('perfilForm', 'submit', async e => { e.preventDefault(); const d = dadosForm(e.target); d.consentimento = e.target.elements.consentimento.checked; await api('/perfis' + (d.id ? '/' + d.id : ''), d.id ? 'PUT' : 'POST', d); $('painelPerfil').hidden = true; avisar('Perfil salvo.'); await aposAlteracao(); });
for (const id of ['buscaPerfis', 'ordemPerfis']) ouvir(id, id.startsWith('busca') ? 'input' : 'change', renderPerfis);
ouvir('perfilMarcadores', 'change', async () => { $('painelMarcador').hidden = true; await carregarMarcadores(); }); ouvir('novoMarcador', 'click', () => abrirMarcador()); ouvir('marcadorForm', 'submit', async e => { e.preventDefault(); const d = dadosForm(e.target); d.perfilId = $('perfilMarcadores').value; await api('/marcadores' + (d.id ? '/' + d.id : ''), d.id ? 'PUT' : 'POST', d); $('painelMarcador').hidden = true; avisar('Marcador salvo.'); await aposAlteracao(); });
for (let i = 1; i <= 22; i++) { const o = el('option', 'Cromossoma ' + i); o.value = i; $('filtroCromossomo').append(o); } for (const id of ['buscaMarcadores', 'filtroCromossomo', 'ordemMarcadores']) ouvir(id, id.startsWith('busca') ? 'input' : 'change', renderMarcadores);
ouvir('importarCsv', 'click', async () => { const file = $('csvInput').files[0], perfilId = $('perfilMarcadores').value; if (!file || !perfilId) throw Error('Selecione um perfil e um ficheiro CSV.'); if (file.size > 1000000) throw Error('Ficheiro muito grande (máximo 1 MB).'); const marcadores = lerCsv(await file.text()); const r = await api('/marcadores/importar', 'POST', { perfilId, marcadores }); $('csvInput').value = ''; avisar(`${r.quantidade} marcadores importados.`); await aposAlteracao(); });
ouvir('perfilComparar', 'change', () => carregarCorrespondencias(false)); ouvir('comparar', 'click', () => carregarCorrespondencias(true)); for (const id of ['buscaCorrespondencias', 'filtroCorrespondencias', 'ordemCorrespondencias']) ouvir(id, id.startsWith('busca') ? 'input' : 'change', renderCorrespondencias);
// Botão + Novo utilizador.
$('novoUsuario').type = 'button';
ouvir('novoUsuario', 'click', e => {
    e.preventDefault();
    abrirUsuario();
});

// Salvar utilizador: POST para novo cadastro e PUT para edição.
ouvir('usuarioForm', 'submit', async e => {
    e.preventDefault();
    const formulario = e.target;
    const d = dadosForm(formulario);
    const novo = !d.id;
    if (!$('campoAtivo').hidden) {
        d.ativo = formulario.elements.namedItem('ativo').checked;
    } else {
        delete d.ativo;
    }
    if (novo) delete d.id;
    const botaoSalvar = e.submitter || formulario.querySelector('[type="submit"]');
    botaoSalvar.disabled = true;
    try {
        const u = await api('/usuarios' + (novo ? '' : '/' + d.id), novo ? 'POST' : 'PUT', d);
        $('painelUsuario').hidden = true;
        if (u.id === estado.usuario.id && d.senha) {
            mostrarEntrada();
            avisar('Senha alterada. Faça login novamente.');
            return;
        }
        if (u.id === estado.usuario.id) {
            estado.usuario = u;
            $('nomeConta').textContent = u.nome;
            $('avatar').textContent = u.nome.slice(0, 1).toUpperCase();
            $('saudacao').textContent = 'Olá, ' + u.nome.split(' ')[0] + '!';
        }
        // Limpa uma pesquisa anterior, para o novo registo não ficar oculto.
        $('buscaUsuarios').value = '';
        avisar(novo ? 'Utilizador cadastrado.' : 'Utilizador salvo.');
        await aposAlteracao();
    } finally {
        botaoSalvar.disabled = false;
    }
});

// Pesquisa e ordenação dos utilizadores.
const campoPesquisa = $('buscaUsuarios');
campoPesquisa.setAttribute('autocomplete', 'off');
for (const evento of ['input', 'keyup', 'change', 'search']) {
    ouvir('buscaUsuarios', evento, renderUsuarios);
}
ouvir('ordemUsuarios', 'change', renderUsuarios);

const comunicacao = criarComunicacao({ estado, navegar, executar });

// Recuperar uma sessão existente.
(async () => {
    try {
        const u = await api('/auth/me');
        await entrar(u);
    } catch (e) {
        mostrarEntrada();
        if (e.status !== 401) avisar(e.message, true);
    }
})();
