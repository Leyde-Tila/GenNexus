const { DataTypes } = require('sequelize');
const sequelize = require('../connection');
const Usuario = sequelize.define('Usuario', {
    id:{type:DataTypes.INTEGER,primaryKey:true,autoIncrement:true},
    nome:{type:DataTypes.STRING(100),allowNull:false}, email:{type:DataTypes.STRING(255),allowNull:false,unique:true},
    senha:{type:DataTypes.STRING(60),allowNull:false},
    role:{type:DataTypes.STRING(20),allowNull:false,defaultValue:'usuario'},
    ativo:{type:DataTypes.BOOLEAN,allowNull:false,defaultValue:true}
}, {tableName:'usuarios',timestamps:false,defaultScope:{attributes:{exclude:['senha']}},scopes:{comSenha:{attributes:['id','nome','email','senha','role','ativo']}}});
Usuario.associate = ({Perfil,Sessao}) => {
    Usuario.hasMany(Perfil,{as:'perfis',foreignKey:'usuarioId',onDelete:'CASCADE'});
    Usuario.hasMany(Sessao,{as:'sessoes',foreignKey:'usuarioId',onDelete:'CASCADE'});
};
module.exports = Usuario;
