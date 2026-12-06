const {Usuario,Perfil,Marcador,Sessao,Contacto,Conversa,Mensagem}=require('../database/models');const {Op}=require('sequelize');
async function contagens(usuario){const global=usuario.role==='admin';const pessoais=await Perfil.findAll({where:{usuarioId:usuario.id},attributes:['id','consentimento','nome']});const ids=pessoais.map(p=>p.id);const filtro={perfilId:{[Op.in]:ids}};
    const [usuarios,ativos,perfis,marcadores,sessoes]=await Promise.all([global?Usuario.count():1,global?Usuario.count({where:{ativo:true}}):1,Perfil.count(global?{}:{where:{usuarioId:usuario.id}}),Marcador.count(global?{}:{where:filtro}),Sessao.count({where:{...(global?{}:{usuarioId:usuario.id}),expiraEm:{[Op.gt]:new Date()}}})]);const [contactos,conversas,mensagens]=await Promise.all([
        Contacto.count(global?{}:{where:{usuarioId:usuario.id}}),
        Conversa.count(global?{}:{where:{[Op.or]:[{perfilAId:{[Op.in]:ids}},{perfilBId:{[Op.in]:ids}}]}}),
        Mensagem.count(global?{}:{where:{remetenteId:usuario.id}})
    ]);return {usuarios,ativos,perfis,marcadores,sessoes,contactos,conversas,mensagens,pessoais};}
module.exports={contagens};
