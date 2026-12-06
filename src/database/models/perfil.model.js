const { DataTypes } = require('sequelize');
const sequelize = require('../connection');
const Perfil = sequelize.define('Perfil', {
    id:{type:DataTypes.INTEGER,primaryKey:true,autoIncrement:true},
    usuarioId:{type:DataTypes.INTEGER,allowNull:false,field:'usuario_id'},
    nome:{type:DataTypes.STRING(100),allowNull:false}, pais:{type:DataTypes.STRING(80),allowNull:false},
    consentimento:{type:DataTypes.BOOLEAN,allowNull:false,defaultValue:false},
    dataCadastro:{type:DataTypes.DATE,allowNull:false,defaultValue:DataTypes.NOW,field:'data_cadastro'}
},{tableName:'perfis_geneticos',timestamps:false});
Perfil.associate = ({Usuario,Marcador}) => {
    Perfil.belongsTo(Usuario,{as:'usuario',foreignKey:'usuarioId'});
    Perfil.hasMany(Marcador,{as:'marcadores',foreignKey:'perfilId',onDelete:'CASCADE'});
};
module.exports = Perfil;
