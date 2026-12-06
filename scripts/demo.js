const bcrypt=require('bcrypt');
const {randomBytes}=require('node:crypto');
const {sequelize,Usuario,Perfil,Marcador}=require('../src/database/models');
const {pessoas,gerar}=require('./familia');
(async()=>{
    try{
        const password='Demo-'+randomBytes(9).toString('hex');
        const emails=['admin@genelink.test',...pessoas.map(p=>p.email)];
        const jaExiste=await Usuario.count({where:{email:emails}});
        if(jaExiste){console.log('Contas de demonstração já existem. Não foram alteradas.');return;}
        const senha=await bcrypt.hash(password,12);
        await sequelize.transaction(async transaction=>{
            await Usuario.create({nome:'Administrador GenNexus',email:emails[0],senha,role:'admin',ativo:true},{transaction});
            for(const p of pessoas){const u=await Usuario.create({nome:p.nome,email:p.email,senha,role:'usuario',ativo:true},{transaction});const perfil=await Perfil.create({usuarioId:u.id,nome:p.nome,pais:p.pais,consentimento:true},{transaction});await Marcador.bulkCreate(gerar(p.tipo).map(m=>({...m,perfilId:perfil.id})),{transaction});}
        });
        console.log('Família fictícia criada: 7 perfis e 616 marcadores.\nAdministrador: admin@genelink.test\nConta de referência: ana@genelink.test\nSenha temporária para as contas demo: '+password+'\nGuarde esta senha localmente. Não publique o ambiente de demonstração.');
    }catch(e){console.error('Falha ao criar dados demo. Execute npm run db:init primeiro.',e.message);process.exitCode=1;}
    finally{await sequelize.close();}
})();
