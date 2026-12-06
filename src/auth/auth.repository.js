const {Usuario,Sessao} = require('../database/models');
const {Op}=require('sequelize');
module.exports = {
    buscarPorEmail: email => Usuario.scope('comSenha').findOne({where:{email}}),
    criarUsuario: dados => Usuario.create(dados),
    criarSessao: dados => Sessao.create(dados),
    removerSessao: id => Sessao.destroy({where:{id}}),
    limparExpiradas: () => Sessao.destroy({where:{expiraEm:{[Op.lt]:new Date()}}})
};
