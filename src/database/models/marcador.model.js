const { DataTypes } = require('sequelize');
const sequelize = require('../connection');
const Marcador = sequelize.define('Marcador', {
    id:{type:DataTypes.INTEGER,primaryKey:true,autoIncrement:true}, perfilId:{type:DataTypes.INTEGER,allowNull:false,field:'perfil_id'},
    cromossomo:{type:DataTypes.INTEGER,allowNull:false}, rsid:{type:DataTypes.STRING(40),allowNull:false},
    posicao:{type:DataTypes.INTEGER,allowNull:false}, genotipo:{type:DataTypes.STRING(2),allowNull:false},
    origemA:{type:DataTypes.STRING(40),field:'origem_a'}, origemB:{type:DataTypes.STRING(40),field:'origem_b'}
},{tableName:'marcadores',timestamps:false});
Marcador.associate = ({Perfil}) => Marcador.belongsTo(Perfil,{as:'perfil',foreignKey:'perfilId'});
module.exports = Marcador;
