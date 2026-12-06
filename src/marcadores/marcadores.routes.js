const router=require('express').Router();
const c=require('./marcadores.controller');
router.get('/marcadores',c.listar);
router.get('/marcadores/:id',c.buscarPorId);
router.post("/marcadores/importar",c.importar);
router.post('/marcadores',c.criar);
router.put('/marcadores/:id',c.atualizar);
router.delete('/marcadores/:id',c.deletar);
module.exports=router;
