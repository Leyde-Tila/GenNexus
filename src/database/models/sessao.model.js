const { DataTypes } = require('sequelize');
const sequelize = require('../connection');
const Sessao = sequelize.define('Sessao', {
    id:{type:DataTypes.UUID,primaryKey:true},
    usuarioId:{type:DataTypes.INTEGER,allowNull:false,field:'usuario_id'},
    expiraEm:{type:DataTypes.DATE,allowNull:false,field:'expira_em'}
},{tableName:'sessoes',timestamps:false});
Sessao.associate = ({Usuario}) => Sessao.belongsTo(Usuario,{as:'usuario',foreignKey:'usuarioId'});
module.exports = Sessao;
