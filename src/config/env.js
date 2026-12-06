require('dotenv').config({path:require('node:path').join(__dirname,'../../.env')});
const jwtSecret = process.env.JWT_SECRET;
if (!jwtSecret || jwtSecret.length < 48) throw new Error('Execute npm run configurar para gerar o .env.');
module.exports = {
    port: Number(process.env.PORT || 3001), jwtSecret,
    production: process.env.NODE_ENV === 'production',
    database: {name:process.env.DB_NAME || 'gennexus', user:process.env.DB_USER || 'postgres',
        password:process.env.DB_PASSWORD || '', host:process.env.DB_HOST || 'localhost', port:Number(process.env.DB_PORT || 5432)}
};
