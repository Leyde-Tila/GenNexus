const router=require('express').Router();
const c=require('./perfis.controller');
router.get('/perfis',c.listar);
router.get('/perfis/:id',c.buscarPorId);

router.post('/perfis',c.criar);
router.put('/perfis/:id',c.atualizar);
router.delete('/perfis/:id',c.deletar);
module.exports=router;
