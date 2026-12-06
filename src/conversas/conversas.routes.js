const router=require('express').Router();const c=require('./conversas.controller');
router.get('/contactos/correspondencia/:origem/:destino',c.contactos);
router.get('/conversas',c.listar);router.post('/conversas',c.abrir);
router.get('/conversas/:id/mensagens',c.mensagens);router.post('/conversas/:id/mensagens',c.enviar);
module.exports=router;
