const {DataTypes}=require('sequelize');
const sequelize=require('../connection');
const Conversa=sequelize.define('Conversa',{
    id:{type:DataTypes.INTEGER,primaryKey:true,autoIncrement:true},
    perfilAId:{type:DataTypes.INTEGER,field:'perfil_a_id',allowNull:false},
    perfilBId:{type:DataTypes.INTEGER,field:'perfil_b_id',allowNull:false},
    criadaEm:{type:DataTypes.DATE,field:'criada_em',defaultValue:DataTypes.NOW}
},{tableName:'conversas',timestamps:false,indexes:[{unique:true,fields:['perfil_a_id','perfil_b_id']}]});
Conversa.associate=({Perfil,Mensagem})=>{
    Conversa.belongsTo(Perfil,{as:'perfilA',foreignKey:'perfilAId'});
    Conversa.belongsTo(Perfil,{as:'perfilB',foreignKey:'perfilBId'});
    Conversa.hasMany(Mensagem,{foreignKey:'conversaId'});
};
module.exports=Conversa;
