const repo=require('./perfis.repository');
const v=require('../utils/validacao');
function dados(d){return {nome:v.texto(d.nome,'o nome do perfil',100),pais:v.texto(d.pais,'o país',80),consentimento:v.booleano(d.consentimento,'Consentimento')};}
async function buscarPorId(usuario,id){const p=await repo.buscarPorId(v.inteiro(id,'ID do perfil'));if(!p||p.usuarioId!==usuario.id)throw v.erroHttp(404,'Perfil não encontrado ou não autorizado.');return p;}
async function listar(usuario){return repo.listar(usuario.id);}
async function criar(usuario,d={}){return repo.criar({...dados(d),usuarioId:usuario.id});}
async function atualizar(usuario,id,d={}){return repo.atualizar(await buscarPorId(usuario,id),dados(d));}
async function deletar(usuario,id){return repo.deletar(await buscarPorId(usuario,id));}
module.exports={listar,buscarPorId,criar,atualizar,deletar};
