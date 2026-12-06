const {Conversa,Mensagem,Perfil,Usuario,Contacto,Marcador}=require('../database/models');
const {Op}=require('sequelize');
module.exports={
    perfil:id=>Perfil.findByPk(id),usuario:id=>Usuario.findByPk(id),contacto:id=>Contacto.findByPk(id),
    marcadores:id=>Marcador.findAll({where:{perfilId:id},raw:true}),
    buscar:id=>Conversa.findByPk(id),
    listar:async usuarioId=>{const perfis=await Perfil.findAll({where:{usuarioId},attributes:['id'],raw:true});const ids=perfis.map(p=>p.id);return Conversa.findAll({where:{[Op.or]:[{perfilAId:{[Op.in]:ids}},{perfilBId:{[Op.in]:ids}}]},order:[['id','DESC']]});},
    abrir:async(perfilAId,perfilBId)=>{const [c]=await Conversa.findOrCreate({where:{perfilAId,perfilBId}});return c;},
    mensagens:async conversaId=>(await Mensagem.findAll({where:{conversaId},order:[['id','DESC']],limit:200})).reverse(),
    enviar:d=>Mensagem.create(d)
};
