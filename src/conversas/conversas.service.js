const repo=require('./conversas.repository');
const {comparar}=require('../correspondencias/algoritmo');
const {resumo}=require('../contactos/contactos.service');
const v=require('../utils/validacao');
// A identidade é sempre obtida da sessão. Nem administradores têm acesso especial.
async function verificar(usuario,origemId,destinoId){
    const a=await repo.perfil(v.inteiro(origemId,'Perfil de origem'));
    const b=await repo.perfil(v.inteiro(destinoId,'Perfil de destino'));
    if(!a||!b||a.usuarioId!==usuario.id||a.usuarioId===b.usuarioId)throw v.erroHttp(404,'Correspondência indisponível.');
    const outro=await repo.usuario(b.usuarioId);
    if(!a.consentimento||!b.consentimento||!outro?.ativo)throw v.erroHttp(403,'Correspondência indisponível ou sem autorização.');
    const [ma,mb]=await Promise.all([repo.marcadores(a.id),repo.marcadores(b.id)]);
    if(!(comparar(ma,mb).percentagem>0))throw v.erroHttp(403,'É necessária uma correspondência simulada positiva.');
    const [ca,cb]=await Promise.all([repo.contacto(usuario.id),repo.contacto(b.usuarioId)]);
    if(!ca?.aceitaContato||!cb?.aceitaContato)throw v.erroHttp(403,'Ambas as pessoas precisam autorizar conversas em Contactos.');
    return {a,b,cb};
}
async function acesso(usuario,c){if(!c)throw v.erroHttp(404,'Conversa indisponível.');const a=await repo.perfil(c.perfilAId);const b=await repo.perfil(c.perfilBId);if(a?.usuarioId===usuario.id)return verificar(usuario,a.id,b?.id);if(b?.usuarioId===usuario.id)return verificar(usuario,b.id,a?.id);throw v.erroHttp(404,'Conversa indisponível.');}
function exibir(c,a,b){return {id:c.id,meuPerfil:a.nome,perfil:b.nome,pais:b.pais};}
async function contactos(usuario,origemId,destinoId){const {b,cb}=await verificar(usuario,origemId,destinoId);return {nome:b.nome,partilhado:!!cb.compartilhaContato,contactos:cb.compartilhaContato?resumo(cb):null};}
async function abrir(usuario,d){const {a,b}=await verificar(usuario,d.origemId,d.destinoId);const c=await repo.abrir(Math.min(a.id,b.id),Math.max(a.id,b.id));return exibir(c,a,b);}
async function listar(usuario){const lista=[];for(const c of await repo.listar(usuario.id)){try{const {a,b}=await acesso(usuario,c);lista.push(exibir(c,a,b));}catch(e){if(![403,404].includes(e.status))throw e;}}return lista;}
async function mensagens(usuario,id){const c=await repo.buscar(v.inteiro(id,'Conversa'));await acesso(usuario,c);return (await repo.mensagens(c.id)).map(m=>({id:m.id,texto:m.texto,enviadaEm:m.enviadaEm,minha:m.remetenteId===usuario.id}));}
async function enviar(usuario,id,d){const c=await repo.buscar(v.inteiro(id,'Conversa'));await acesso(usuario,c);const m=await repo.enviar({conversaId:c.id,remetenteId:usuario.id,texto:v.texto(d.texto,'uma mensagem',2000)});return {id:m.id,texto:m.texto,enviadaEm:m.enviadaEm,minha:true};}
module.exports={contactos,abrir,listar,mensagens,enviar};
