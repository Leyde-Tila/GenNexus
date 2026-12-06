const test=require('node:test');const assert=require('node:assert/strict');const v=require('../src/utils/validacao');
test('Validação de ID e cromossoma',()=>{assert.equal(v.inteiro('22','Cr',22),22);for(const x of [null,0,-1,23,'2.2','abc','1e1',true])assert.throws(()=>v.inteiro(x,'Cr',22));});
test('Validação de e-mail',()=>{assert.equal(v.email(' TESTE@EMAIL.COM '),'teste@email.com');assert.throws(()=>v.email('abc'));});
test('Validação de senha e booleanos',()=>{assert.throws(()=>v.senha('123'));assert.throws(()=>v.senha('a'.repeat(73)));assert.equal(v.senha('senha123'),'senha123');assert.throws(()=>v.booleano('true','Consentimento'));assert.equal(v.booleano(false,'Consentimento'),false);});
