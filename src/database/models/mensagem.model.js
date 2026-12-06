const {DataTypes}=require('sequelize');
const sequelize=require('../connection');
const Mensagem=sequelize.define('Mensagem',{
    id:{type:DataTypes.INTEGER,primaryKey:true,autoIncrement:true},
    conversaId:{type:DataTypes.INTEGER,field:'conversa_id',allowNull:false},
    remetenteId:{type:DataTypes.INTEGER,field:'remetente_id',allowNull:false},
    texto:{type:DataTypes.STRING(2000),allowNull:false},
    enviadaEm:{type:DataTypes.DATE,field:'enviada_em',defaultValue:DataTypes.NOW}
},{tableName:'mensagens',timestamps:false});
Mensagem.associate=({Conversa,Usuario})=>{
    Mensagem.belongsTo(Conversa,{foreignKey:'conversaId'});
    Mensagem.belongsTo(Usuario,{foreignKey:'remetenteId'});
};
module.exports=Mensagem;
