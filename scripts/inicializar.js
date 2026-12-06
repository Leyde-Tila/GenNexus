const fs = require('node:fs');
const path = require('node:path');
const sequelize = require('../src/database/connection');
(async () => {
    try {
        await sequelize.transaction(async transaction => {
            await sequelize.query(fs.readFileSync(path.join(__dirname,'../genelink.sql'),'utf8'), {transaction});
        });
        console.log('Tabelas criadas com sucesso.');
    } catch (erro) { console.error('Falha ao criar tabelas. Confira se o banco existe e o .env está correto.', erro.message); process.exitCode=1; }
    finally { await sequelize.close(); }
})();
