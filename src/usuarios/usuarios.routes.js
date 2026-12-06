const router=require('express').Router();
const c=require('./usuarios.controller');
router.get('/usuarios',c.listar);
router.get('/usuarios/:id',c.buscarPorId);

router.post('/usuarios',require('../middlewares/autorizar')('admin'),c.criar);
router.put('/usuarios/:id',c.atualizar);
router.delete('/usuarios/:id',c.deletar);
module.exports=router;
