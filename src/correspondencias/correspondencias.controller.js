const service=require('./correspondencias.service');
async function listar(req,res){res.json(await service.listar(req.usuario,req.query.perfilId));}
async function comparar(req,res){res.json(await service.listar(req.usuario,req.body.perfilId));}
module.exports={listar,comparar};
