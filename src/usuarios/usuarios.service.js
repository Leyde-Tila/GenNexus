const bcrypt=require('bcrypt');
const repo=require('./usuarios.repository');
const v=require('../utils/validacao');
const {resumo}=require('../auth/auth.service');
function autorizar(usuario,id){if(usuario.role!=='admin'&&usuario.id!==id)throw v.erroHttp(403,'Você não tem permissão para gerir esta conta.');}
async function buscarPorId(usuario,id){id=v.inteiro(id,'ID');autorizar(usuario,id);const u=await repo.buscarPorId(id);if(!u)throw v.erroHttp(404,'Utilizador não encontrado.');return u;}
async function listar(usuario){return usuario.role==='admin'? (await repo.listar()).map(resumo):[resumo(usuario)];}
async function criar(usuario,d={}){if(usuario.role!=='admin')throw v.erroHttp(403,'Apenas o administrador pode cadastrar outras contas.');
    return resumo(await repo.criar({nome:v.texto(d.nome,'o nome',100),email:v.email(d.email),senha:await bcrypt.hash(v.senha(d.senha),12),role:'usuario',ativo:true}));}
async function atualizar(usuario,id,d={}){const u=await buscarPorId(usuario,id);const dados={nome:v.texto(d.nome,'o nome',100),email:v.email(d.email)};
    if(d.senha)dados.senha=await bcrypt.hash(v.senha(d.senha),12);
    if(usuario.role==='admin'&&u.id!==usuario.id){if(d.ativo!==undefined)dados.ativo=v.booleano(d.ativo,'Estado');}
    return resumo(await repo.atualizar(u,dados));}
async function deletar(usuario,id){const u=await buscarPorId(usuario,id);if(u.role==='admin')throw v.erroHttp(409,'A conta de administração não pode ser excluída pela interface.');await repo.deletar(u);}
module.exports={listar,buscarPorId,criar,atualizar,deletar};
