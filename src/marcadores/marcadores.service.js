const repo=require('./marcadores.repository');
const perfis=require('../perfis/perfis.service');
const v=require('../utils/validacao');
function origem(valor){if(valor===undefined||valor===null||valor==='')return null;const s=v.texto(valor,'o código de origem',40);if(!/^[A-Za-z0-9_-]+$/.test(s))throw v.erroHttp(400,'Origem simulada: use letras, números, hífen ou underscore.');return s;}
function validar(d={}){const rsid=v.texto(d.rsid,'o rsID',40);if(!/^rs\d+$/.test(rsid))throw v.erroHttp(400,'rsID inválido. Exemplo: rs10001.');
    const genotipo=v.texto(d.genotipo,'o genótipo',2).toUpperCase();if(!/^[ACGT]{2}$/.test(genotipo))throw v.erroHttp(400,'Genótipo inválido: utilize dois caracteres A, C, G ou T.');
    const origemA=origem(d.origemA),origemB=origem(d.origemB);if(Boolean(origemA)!==Boolean(origemB))throw v.erroHttp(400,'Preencha as duas origens simuladas ou deixe ambas vazias.');
    return {cromossomo:v.inteiro(d.cromossomo,'Cromossoma',22),rsid,posicao:v.inteiro(d.posicao,'Posição'),genotipo,origemA,origemB};}
async function listar(usuario,q){const p=await perfis.buscarPorId(usuario,q.perfilId);return repo.listar(p.id);}
async function buscarPorId(usuario,id){const m=await repo.buscarPorId(v.inteiro(id,'ID do marcador'));if(!m)throw v.erroHttp(404,'Marcador não encontrado.');await perfis.buscarPorId(usuario,m.perfilId);return m;}
async function criar(usuario,d={}){const p=await perfis.buscarPorId(usuario,d.perfilId);return repo.criar({...validar(d),perfilId:p.id});}
async function atualizar(usuario,id,d={}){return repo.atualizar(await buscarPorId(usuario,id),validar(d));}
async function deletar(usuario,id){return repo.deletar(await buscarPorId(usuario,id));}
async function importar(usuario,d={}){const p=await perfis.buscarPorId(usuario,d.perfilId);if(!Array.isArray(d.marcadores)||d.marcadores.length<1||d.marcadores.length>5000)throw v.erroHttp(400,'Importe entre 1 e 5.000 marcadores sintéticos.');
    const dados=d.marcadores.map((m,i)=>{try{return {...validar(m),perfilId:p.id};}catch(e){throw v.erroHttp(400,`Linha ${i+2}: ${e.message}`);}});await repo.importar(dados);return {quantidade:dados.length};}
module.exports={listar,buscarPorId,criar,atualizar,deletar,importar,validar};
