const router=require('express').Router();const c=require('./contactos.controller');
router.get('/contactos/me',c.buscar);router.put('/contactos/me',c.salvar);module.exports=router;
