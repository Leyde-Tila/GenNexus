const repo=require('./contactos.repository');
const v=require('../utils/validacao');
const campos={telefone:30,whatsapp:30,emailContato:255,instagram:80,cidade:80,bio:500};
function resumo(c){const r={};for(const k of Object.keys(campos))r[k]=c?.[k]??'';return r;}
function opcional(valor,nome,max){if(typeof valor!=='string'||valor.trim().length>max)throw v.erroHttp(400,`${nome} inválido (até ${max} caracteres).`);return valor.trim();}
async function buscar(usuario){const c=await repo.buscar(usuario.id);return {...resumo(c),aceitaContato:c?.aceitaContato??false,compartilhaContato:c?.compartilhaContato??false};}
async function salvar(usuario,d){const dados={};for(const [k,max] of Object.entries(campos))dados[k]=opcional(d[k]??'',k,max);
    if(dados.emailContato)dados.emailContato=v.email(dados.emailContato);
    dados.aceitaContato=v.booleano(d.aceitaContato,'Permissão de chat');
    dados.compartilhaContato=dados.aceitaContato&&v.booleano(d.compartilhaContato,'Partilha de contactos');
    await repo.salvar(usuario.id,dados);return buscar(usuario);
}
module.exports={buscar,salvar,resumo};
