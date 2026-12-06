const {Contacto}=require('../database/models');
module.exports={buscar:id=>Contacto.findByPk(id),salvar:async(usuarioId,dados)=>{
    await Contacto.upsert({usuarioId,...dados});
    return Contacto.findByPk(usuarioId);
}};
