// O vídeo é local e só reproduz enquanto a tela de login está visível.
const entrada = document.getElementById('entrada');
const video = document.getElementById('videoLogin');
const botao = document.getElementById('alternarVideoLogin');
const movimento = window.matchMedia('(prefers-reduced-motion: reduce)');
let pausado = movimento.matches;
function atualizarBotao() {
    const texto = video.paused ? 'Reproduzir animação' : 'Pausar animação';
    botao.textContent = texto;
    botao.setAttribute('aria-label', texto);
}
function atualizar() {
    if (!entrada.hidden && !document.hidden && !pausado) {
        video.play().catch(atualizarBotao);
    } else video.pause();
    atualizarBotao();
}
botao.addEventListener('click', () => { pausado = !video.paused; atualizar(); });
video.addEventListener('play', atualizarBotao);
video.addEventListener('pause', atualizarBotao);
movimento.addEventListener('change', e => { if (e.matches) pausado = true; atualizar(); });
document.addEventListener('visibilitychange', atualizar);
new MutationObserver(atualizar).observe(entrada, {attributes: true, attributeFilter: ['hidden']});
atualizar();
