const express=require('express');
const cookieParser=require('cookie-parser');
const path=require('node:path');
const app=express();
app.disable('x-powered-by');
app.use((req,res,next)=>{
    res.set({'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY','Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; object-src 'none'; frame-src 'none'; media-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'"});
    if(req.path.startsWith('/api/')) res.set('Cache-Control','no-store');
    // Frontend e API têm a mesma origem. Bloqueia requisições de outras origens.
    const origem=req.get('Origin');
    if(origem && origem!==`${req.protocol}://${req.get('host')}`) return res.status(403).json({erro:'Origem não permitida.'});
    next();
});
app.use(express.json({limit:'2mb'}));
app.use(cookieParser());
app.use((req,res,next)=>{
    if(['POST','PUT'].includes(req.method) && req.path.startsWith('/api/') && req.path!=='/api/auth/logout' && (!req.body || typeof req.body!=='object' || Array.isArray(req.body))) return res.status(400).json({erro:'Envie um objeto JSON válido.'});
    next();
});
app.use('/api',require('./auth/auth.routes'));
const autenticar=require('./middlewares/autenticar');
app.use('/api', autenticar);
for(const modulo of ['usuarios','perfis','marcadores','correspondencias','dashboard','contactos','conversas']) {
    app.use('/api', require(`./${modulo}/${modulo}.routes`));
}
app.use(express.static(path.join(__dirname,'../public')));
app.use((req,res)=>res.status(404).json({erro:'Página ou rota não encontrada.'}));
app.use((erro,req,res,next)=>{
    if(res.headersSent) return next(erro);
    if(erro.type==='entity.parse.failed') return res.status(400).json({erro:'JSON inválido.'});
    if(erro.type==='entity.too.large') return res.status(413).json({erro:'Ficheiro ou requisição muito grande.'});
    if(erro.name==='SequelizeUniqueConstraintError') return res.status(409).json({erro:'Já existe um registo com estes dados.'});
    if(erro.name==='SequelizeForeignKeyConstraintError') return res.status(409).json({erro:'Registo relacionado indisponível.'});
    if(erro.status && erro.status>=400 && erro.status<500) return res.status(erro.status).json({erro:erro.message});
    console.error('Falha interna:',erro.name);
    return res.status(500).json({erro:'Não foi possível concluir a operação. Confira a conexão ou tente novamente.'});
});
module.exports=app;
