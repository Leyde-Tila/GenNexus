const service=require('./auth.service');
const config=require('../config/env');
const cookie={httpOnly:true,sameSite:'strict',secure:config.production,path:'/'};
async function registrar(req,res){res.status(201).json(await service.registrar(req.body));}
async function login(req,res){const {token,usuario}=await service.login(req.body);res.cookie('genelink',token,{...cookie,maxAge:8*3600000});res.json({usuario,token});}
async function logout(req,res){await service.logout(req.sessaoId);res.clearCookie('genelink',cookie);res.status(204).end();}
function me(req,res){res.json(service.resumo(req.usuario));}
module.exports={registrar,login,logout,me};
