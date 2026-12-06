const {Usuario,Sessao,sequelize}=require('../database/models');
module.exports={listar:()=>Usuario.findAll({order:[['nome','ASC']]}),buscarPorId:id=>Usuario.findByPk(id),criar:d=>Usuario.create(d),
    atualizar:(u,d)=>sequelize.transaction(async transaction=>{await u.update(d,{transaction});if(d.senha||d.ativo===false||d.role) await Sessao.destroy({where:{usuarioId:u.id},transaction});return u;}),deletar:u=>u.destroy()};
