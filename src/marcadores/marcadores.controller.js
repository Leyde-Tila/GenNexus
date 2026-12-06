const service=require('./marcadores.service');
async function listar(req,res){res.json(await service.listar(req.usuario,req.query));}
async function buscarPorId(req,res){res.json(await service.buscarPorId(req.usuario,req.params.id));}
async function criar(req,res){res.status(201).json(await service.criar(req.usuario,req.body));}
async function atualizar(req,res){res.json(await service.atualizar(req.usuario,req.params.id,req.body));}
async function deletar(req,res){await service.deletar(req.usuario,req.params.id);res.status(204).end();}
async function importar(req,res){res.status(201).json(await service.importar(req.usuario,req.body));}
module.exports={listar,buscarPorId,criar,atualizar,deletar,importar};
