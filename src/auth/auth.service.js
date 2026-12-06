const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const {randomUUID,randomBytes}=require('node:crypto');
const config = require('../config/env');
const repo = require('./auth.repository');
const v=require('../utils/validacao');
const resumo = u => ({id:u.id,nome:u.nome,email:u.email,role:u.role,ativo:u.ativo});
const hashFicticio=bcrypt.hash(randomBytes(24).toString('hex'),12);
async function registrar(dados={}) {
    const usuario=await repo.criarUsuario({nome:v.texto(dados.nome,'o nome',100),email:v.email(dados.email),senha:await bcrypt.hash(v.senha(dados.senha),12),role:'usuario',ativo:true});
    return resumo(usuario);
}
async function login(dados={}) {
    const email=v.email(dados.email);
    if(typeof dados.senha!=='string'||Buffer.byteLength(dados.senha)>72) throw v.erroHttp(401,'E-mail ou senha incorretos.');
    const usuario=await repo.buscarPorEmail(email);
    const valido=await bcrypt.compare(dados.senha,usuario?.senha ?? await hashFicticio);
    if(!usuario||!valido||!usuario.ativo) throw v.erroHttp(401,'E-mail ou senha incorretos, ou conta indisponível.');
    const id=randomUUID();
    await repo.limparExpiradas();
    await repo.criarSessao({id,usuarioId:usuario.id,expiraEm:new Date(Date.now()+8*3600000)});
    const token=jwt.sign({id:usuario.id,sid:id},config.jwtSecret,{algorithm:'HS256',expiresIn:'8h',issuer:'genelink',audience:'genelink-web'});
    return {token,usuario:resumo(usuario)};
}
module.exports={registrar,login,resumo,logout:repo.removerSessao};
