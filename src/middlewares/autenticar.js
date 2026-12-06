const jwt=require('jsonwebtoken');
const {Usuario,Sessao}=require('../database/models');
const config=require('../config/env');
const {erroHttp}=require('../utils/validacao');
module.exports=async function autenticar(req,res,next) {
    const bearer=/^Bearer\s+(\S+)$/i.exec(req.get('Authorization')||'');
    const token=bearer?.[1]||req.cookies.genelink;
    let payload;
    try {
        payload=jwt.verify(token,config.jwtSecret,{algorithms:['HS256'],issuer:'genelink',audience:'genelink-web'});
        if(!Number.isSafeInteger(payload.id)||payload.id<1||typeof payload.sid!=='string'||! /^[0-9a-f-]{36}$/i.test(payload.sid)) throw Error();
    } catch { throw erroHttp(401,'Sessão ausente ou expirada. Faça login.'); }
    const sessao=await Sessao.findByPk(payload.sid);
    const usuario=await Usuario.findByPk(payload.id);
    if(!sessao||sessao.usuarioId!==payload.id||sessao.expiraEm<=new Date()||!usuario?.ativo) throw erroHttp(401,'Sessão inválida. Faça login.');
    req.usuario=usuario; req.sessaoId=sessao.id; next();
};
