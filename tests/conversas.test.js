const {test}=require('node:test');const assert=require('node:assert/strict');
// Repositórios em memória: testam as regras de negócio sem exigir PostgreSQL.
const perfis={1:{id:1,usuarioId:10,nome:'Ana',pais:'MZ',consentimento:true},2:{id:2,usuarioId:20,nome:'João',pais:'MZ',consentimento:true},3:{id:3,usuarioId:30,nome:'Isabel',pais:'BR',consentimento:true}};
const contactos={10:{aceitaContato:true,compartilhaContato:false},20:{aceitaContato:true,compartilhaContato:false,telefone:'123'},30:{aceitaContato:true,compartilhaContato:true}};
const c={id:1,perfilAId:1,perfilBId:2};let enviados=[];
const marcadores=id=>Array.from({length:22},(_,i)=>({cromossomo:i+1,posicao:1,rsid:'rs'+i,genotipo:'AG',origemA:id===3?'X':'P',origemB:id===1?'M':id===2?'Q':'Y'}));
function mock(path,exports){const id=require.resolve(path);require.cache[id]={id,filename:id,loaded:true,exports};}
mock('../src/conversas/conversas.repository',{perfil:async id=>perfis[id],usuario:async id=>({id,ativo:true}),contacto:async id=>contactos[id],marcadores:async id=>marcadores(id),buscar:async id=>id===1?c:null,listar:async()=>[c],abrir:async(a,b)=>{assert.equal(a,1);assert.equal(b,2);return c;},mensagens:async()=>enviados,enviar:async d=>{const m={...d,id:enviados.length+1,enviadaEm:new Date()};enviados.push(m);return m;}});
mock('../src/contactos/contactos.repository',{buscar:async id=>contactos[id],salvar:async(id,d)=>{contactos[id]=d;return d;}});
const s=require('../src/conversas/conversas.service');const cs=require('../src/contactos/contactos.service');
const a={id:10,role:'usuario'},b={id:20,role:'usuario'},admin={id:99,role:'admin'};
test('chat entre correspondências autorizadas e ordenação do par',async()=>{assert.equal((await s.abrir(a,{origemId:1,destinoId:2})).id,1);assert.equal((await s.abrir(b,{origemId:2,destinoId:1})).id,1);});
test('contactos privados por padrão mesmo se chat autorizado',async()=>{const r=await s.contactos(a,1,2);assert.equal(r.contactos,null);});
test('contactos explícitos podem ser partilhados e revogados',async()=>{await cs.salvar(b,{telefone:'123',aceitaContato:true,compartilhaContato:true});assert.equal((await s.contactos(a,1,2)).contactos.telefone,'123');await cs.salvar(b,{telefone:'123',aceitaContato:true,compartilhaContato:false});assert.equal((await s.contactos(a,1,2)).contactos,null);});
test('nega perfil de origem alheio e correspondência zero',async()=>{await assert.rejects(s.abrir(admin,{origemId:1,destinoId:2}),{status:404});await assert.rejects(s.abrir(a,{origemId:1,destinoId:3}),{status:403});});
test('mensagens ficam disponíveis aos dois participantes, não a administradores alheios',async()=>{await s.enviar(a,1,{texto:'Olá!'});assert.equal((await s.mensagens(a,1))[0].minha,true);assert.equal((await s.mensagens(b,1))[0].minha,false);await assert.rejects(s.mensagens(admin,1),{status:404});await assert.rejects(s.enviar(admin,1,{texto:'não'}),{status:404});});
test('mensagem vazia e exageradamente longa são rejeitadas',async()=>{await assert.rejects(s.enviar(a,1,{texto:' '}),{status:400});await assert.rejects(s.enviar(a,1,{texto:'x'.repeat(2001)}),{status:400});});
test('revogar autorização suspende acesso a mensagens e contactos',async()=>{await cs.salvar(b,{aceitaContato:false,compartilhaContato:false});await assert.rejects(s.mensagens(a,1),{status:403});await assert.rejects(s.contactos(a,1,2),{status:403});assert.deepEqual(await s.listar(a),[]);});
test('novas contas não autorizam contactos por padrão',async()=>{const r=await cs.buscar(admin);assert.equal(r.aceitaContato,false);assert.equal(r.compartilhaContato,false);});
