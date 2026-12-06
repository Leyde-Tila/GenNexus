const s=require('./contactos.service');
exports.buscar=async(req,res)=>res.json(await s.buscar(req.usuario));
exports.salvar=async(req,res)=>res.json(await s.salvar(req.usuario,req.body));
