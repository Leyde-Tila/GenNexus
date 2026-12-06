const {Perfil,Usuario}=require('../database/models');
module.exports={listar:usuarioId=>Perfil.findAll({where:{usuarioId},order:[['nome','ASC']]}),buscarPorId:id=>Perfil.findByPk(id),criar:d=>Perfil.create(d),atualizar:(p,d)=>p.update(d),deletar:p=>p.destroy(),
    autorizados:()=>Perfil.findAll({where:{consentimento:true},include:[{model:Usuario,as:'usuario',attributes:[],where:{ativo:true}}],order:[['id','ASC']]})};
