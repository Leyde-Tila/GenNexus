function erroHttp(status, mensagem) { return Object.assign(new Error(mensagem), {status}); }
function texto(valor, nome, max) {
    if(typeof valor !== 'string' || !valor.trim() || valor.trim().length > max) throw erroHttp(400, `Informe ${nome} (até ${max} caracteres).`);
    return valor.trim();
}
function inteiro(valor, nome, max=2147483647) {
    if (!['string','number'].includes(typeof valor) || !/^\d+$/.test(String(valor)) || !Number.isSafeInteger(Number(valor)) || Number(valor)<1 || Number(valor)>max) throw erroHttp(400, `${nome} inválido.`);
    return Number(valor);
}
function email(valor) { const e=texto(valor,'um e-mail',255).toLowerCase(); if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) throw erroHttp(400,'E-mail inválido.'); return e; }
function senha(valor) { if(typeof valor!=='string'||valor.length<8||Buffer.byteLength(valor)>72||valor.includes('\0')) throw erroHttp(400,'A senha deve ter pelo menos 8 caracteres e até 72 bytes.'); return valor; }
function booleano(valor,nome) { if(typeof valor!=='boolean') throw erroHttp(400,`${nome} inválido.`); return valor; }
module.exports={erroHttp,texto,inteiro,email,senha,booleano};
