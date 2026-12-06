const {Marcador}=require('../database/models');
const perfis=require('../perfis/perfis.repository');
const {Op}=require('sequelize');
async function carregar(){const autorizados=await perfis.autorizados();const ids=autorizados.map(p=>p.id);const marcadores=await Marcador.findAll({where:{perfilId:{[Op.in]:ids}},raw:true});const porPerfil=new Map(ids.map(id=>[id,[]]));for(const m of marcadores)porPerfil.get(m.perfilId)?.push(m);return {perfis:autorizados,porPerfil};}
module.exports={carregar};
