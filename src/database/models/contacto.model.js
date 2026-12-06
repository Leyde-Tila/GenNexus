const {DataTypes}=require('sequelize');
const sequelize=require('../connection');
const Contacto=sequelize.define('Contacto',{
    usuarioId:{type:DataTypes.INTEGER,primaryKey:true,field:'usuario_id'},
    telefone:{type:DataTypes.STRING(30),defaultValue:''},
    whatsapp:{type:DataTypes.STRING(30),defaultValue:''},
    emailContato:{type:DataTypes.STRING(255),field:'email_contato',defaultValue:''},
    instagram:{type:DataTypes.STRING(80),defaultValue:''},
    cidade:{type:DataTypes.STRING(80),defaultValue:''},
    bio:{type:DataTypes.STRING(500),defaultValue:''},
    aceitaContato:{type:DataTypes.BOOLEAN,field:'aceita_contato',defaultValue:false},
    compartilhaContato:{type:DataTypes.BOOLEAN,field:'compartilha_contato',defaultValue:false}
},{tableName:'contactos',timestamps:false});
Contacto.associate=({Usuario})=>Contacto.belongsTo(Usuario,{foreignKey:'usuarioId'});
module.exports=Contacto;
