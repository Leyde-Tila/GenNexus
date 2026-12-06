const {Marcador,sequelize}=require('../database/models');
module.exports={listar:perfilId=>Marcador.findAll({where:{perfilId},order:[['cromossomo','ASC'],['posicao','ASC']]}),buscarPorId:id=>Marcador.findByPk(id),criar:d=>Marcador.create(d),atualizar:(m,d)=>m.update(d),deletar:m=>m.destroy(),
    importar:dados=>sequelize.transaction(transaction=>Marcador.bulkCreate(dados,{transaction,validate:true}))};
