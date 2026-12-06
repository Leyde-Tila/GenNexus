const s=require('./conversas.service');
exports.contactos=async(req,res)=>res.json(await s.contactos(req.usuario,req.params.origem,req.params.destino));
exports.abrir=async(req,res)=>res.status(201).json(await s.abrir(req.usuario,req.body));
exports.listar=async(req,res)=>res.json(await s.listar(req.usuario));
exports.mensagens=async(req,res)=>res.json(await s.mensagens(req.usuario,req.params.id));
exports.enviar=async(req,res)=>res.status(201).json(await s.enviar(req.usuario,req.params.id,req.body));
