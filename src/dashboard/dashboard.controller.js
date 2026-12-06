const service=require('./dashboard.service');async function resumo(req,res){res.json(await service.resumo(req.usuario,req.query.perfilId));}module.exports={resumo};
