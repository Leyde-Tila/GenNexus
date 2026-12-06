import { api } from './api.js';
import { $, el, botao, avisar, dadosForm } from './ui.js';

// Interface de contactos e chat. O servidor verifica a autorização em cada pedido.
export function criarComunicacao({ estado, navegar, executar }) {
    let conversa = null, versao = 0;
    const campos = ['telefone', 'whatsapp', 'emailContato', 'instagram', 'cidade', 'bio'];
    function limpar() { versao++; conversa = null; $('listaConversas').replaceChildren(); $('mensagensChat').replaceChildren(); $('tituloConversa').textContent = 'Selecione uma conversa'; $('subtituloConversa').textContent = ''; $('mensagemForm').hidden = true; $('mensagemForm').reset(); $('contactosForm').reset(); }
    async function carregarContactos() { const v = versao; const d = await api('/contactos/me'); if (v !== versao) return; const f = $('contactosForm'); for (const k of campos) f.elements.namedItem(k).value = d[k]; for (const k of ['aceitaContato', 'compartilhaContato']) f.elements.namedItem(k).checked = d[k]; }
    async function carregarConversas() { const v = versao; const lista = await api('/conversas'); if (v !== versao) return; const box = $('listaConversas'); box.replaceChildren(); if (!lista.length) box.append(el('p', 'Nenhuma conversa disponível.', 'muted')); for (const c of lista) { const b = botao(c.perfil, executar(() => abrirConversa(c)), 'secondary'); b.classList.add('chat-person'); b.append(el('small', c.meuPerfil + ' · ' + c.pais)); box.append(b); } if (conversa) { const c = lista.find(x => x.id === conversa.id); if (c) await abrirConversa(c); else { conversa = null; $('mensagensChat').replaceChildren(); $('mensagemForm').hidden = true; $('tituloConversa').textContent = 'Conversa indisponível'; $('subtituloConversa').textContent = ''; } } }
    async function abrirConversa(c) {
        const v = ++versao; conversa = c; $('tituloConversa').textContent = c.perfil; $('subtituloConversa').textContent = 'Perfil de referência: ' + c.meuPerfil; $('mensagensChat').replaceChildren(); $('mensagemForm').hidden = true;
        const mensagens = await api('/conversas/' + c.id + '/mensagens'); if (v !== versao || estado.pagina !== 'conversas') return;
        const box = $('mensagensChat'); if (!mensagens.length) box.append(el('p', 'Inicie a conversa com uma saudação.', 'muted')); for (const m of mensagens) { const item = el('div', undefined, 'chat-bubble' + (m.minha ? ' minha' : '')); item.append(el('p', m.texto), el('small', new Date(m.enviadaEm).toLocaleString('pt-BR'))); box.append(item); } box.scrollTop = box.scrollHeight; $('mensagemForm').hidden = false;
    }
    function acoesCorrespondencia(card, origemId, r) {
        const a = el('div', undefined, 'actions'); const info = el('div', undefined, 'contact-detail'); info.hidden = true;
        a.append(botao('Ver contacto', executar(async () => { if (!info.hidden) { info.hidden = true; info.replaceChildren(); return; } const d = await api('/contactos/correspondencia/' + origemId + '/' + r.id); info.replaceChildren(); if (!d.partilhado) { info.append(el('p', 'Contactos externos privados. Pode conversar pelo chat.', 'muted')); } else { const nomes = { telefone: 'Telefone', whatsapp: 'WhatsApp', emailContato: 'E-mail de contacto', instagram: 'Instagram', cidade: 'Cidade / país', bio: 'Apresentação' }; for (const k of campos) if (d.contactos[k]) info.append(el('p', nomes[k] + ': ' + d.contactos[k])); if (!info.children.length) info.append(el('p', 'Nenhum contacto preenchido.', 'muted')); } info.hidden = false; })));
        a.append(botao('Conversar', executar(async () => { const c = await api('/conversas', 'POST', { origemId, destinoId: r.id }); await navegar('conversas'); if (estado.pagina === 'conversas') await abrirConversa(c); }), 'primary')); card.append(a, info);
    }
    $('contactosForm').addEventListener('submit', executar(async e => { e.preventDefault(); const f = e.target, d = dadosForm(f), b = e.submitter; b.disabled = true; try { d.aceitaContato = f.elements.namedItem('aceitaContato').checked; d.compartilhaContato = f.elements.namedItem('compartilhaContato').checked; await api('/contactos/me', 'PUT', d); await carregarContactos(); avisar('Contactos e permissões salvos.'); } finally { b.disabled = false; } }));
    $('atualizarConversas').addEventListener('click', executar(carregarConversas));
    $('mensagemForm').addEventListener('submit', executar(async e => { e.preventDefault(); if (!conversa) return; const c = conversa, b = e.submitter, f = e.target; b.disabled = true; try { await api('/conversas/' + c.id + '/mensagens', 'POST', { texto: f.elements.namedItem('texto').value }); if (conversa?.id === c.id) { f.reset(); await abrirConversa(c); } } finally { b.disabled = false; } }));
    return { limpar, carregarContactos, carregarConversas, acoesCorrespondencia };
}
