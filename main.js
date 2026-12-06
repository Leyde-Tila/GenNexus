const app = require('./src/app');
const { sequelize } = require('./src/database/models');
const config = require('./src/config/env');
async function iniciar() {
    await sequelize.authenticate();
    app.listen(config.port, () => console.log(`GeneLink: http://localhost:${config.port}`));
}
iniciar().catch(() => { console.error('Falha ao conectar ao PostgreSQL. Verifique o .env e execute npm run db:init.'); process.exitCode = 1; });
