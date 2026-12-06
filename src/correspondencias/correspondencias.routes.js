const router=require('express').Router();const c=require('./correspondencias.controller');
router.get('/correspondencias',c.listar);router.post('/correspondencias/comparar',c.comparar);module.exports=router;
