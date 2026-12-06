const router=require('express').Router();router.get('/dashboard',require('./dashboard.controller').resumo);module.exports=router;
