const perfis=require('../perfis/perfis.service');
const repo=require('./correspondencias.repository');
const {comparar}=require('./algoritmo');
const {erroHttp}=require('../utils/validacao');
async function listar(usuario,perfilId){const origem=await perfis.buscarPorId(usuario,perfilId);if(!origem.consentimento)throw erroHttp(403,'Ative o consentimento do perfil para comparar dados.');
    const dados=await repo.carregar();if(!dados.porPerfil.has(origem.id))throw erroHttp(403,'Perfil indisponível para comparação.');
    const a=dados.porPerfil.get(origem.id);return dados.perfis.filter(p=>p.id!==origem.id).map(p=>({id:p.id,nome:p.nome,pais:p.pais,...comparar(a,dados.porPerfil.get(p.id))})).sort((a,b)=>(b.percentagem??-1)-(a.percentagem??-1));}
module.exports={listar};
