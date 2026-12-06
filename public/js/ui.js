export const $ = id => document.getElementById(id);
export function el(tag, texto, classe) { const n = document.createElement(tag); if (texto !== undefined) n.textContent = String(texto); if (classe) n.className = classe; return n; }
let timer;
export function avisar(texto, erro = false) { const n = $('mensagem'); n.textContent = texto; n.className = 'toast' + (erro ? ' erro' : ''); n.hidden = false; clearTimeout(timer); timer = setTimeout(() => n.hidden = true, 6000); }
export function botao(texto, acao, classe = 'secondary') { const b = el('button', texto, classe + ' small-btn'); b.type = 'button'; b.addEventListener('click', acao); return b; }
export function linha(valores) { const tr = el('tr'); for (const valor of valores) { const td = el('td'); if (valor instanceof Node) td.append(valor); else td.textContent = String(valor ?? '—'); tr.append(td); } return tr; }
export function vazio(tbody, colunas, texto) { const tr = el('tr'), td = el('td', texto, 'empty'); td.colSpan = colunas; tr.append(td); tbody.replaceChildren(tr); }
export function tag(texto, ativo = true) { return el('span', texto, 'tag' + (ativo ? '' : ' off')); }
export function opcoes(select, perfis, selecionado) { select.replaceChildren(); const opt = el('option', perfis.length ? 'Selecione um perfil' : 'Nenhum perfil cadastrado'); opt.value = ''; select.append(opt); for (const p of perfis) { const o = el('option', p.nome + (p.consentimento ? '' : ' (privado)')); o.value = p.id; select.append(o); } select.value = perfis.some(p => String(p.id) === String(selecionado)) ? String(selecionado) : String(perfis[0]?.id ?? ''); }
export function dadosForm(form) { return Object.fromEntries(new FormData(form)); }
export const normal = s => String(s ?? '').toLocaleLowerCase('pt-BR');
export const percentual = n => n === null || n === undefined ? '—' : Number(n).toLocaleString('pt-BR', { maximumFractionDigits: 2 }) + '%';
export function barra(valor, max = 100) { const p = el('progress'); p.max = Math.max(1, max); p.value = valor; p.setAttribute('aria-label', `${valor} de ${max}`); return p; }
