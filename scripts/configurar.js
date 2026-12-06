const fs = require('node:fs');
const path = require('node:path');
const { randomBytes } = require('node:crypto');
const destino = path.join(__dirname, '../.env');
if (fs.existsSync(destino)) console.log('.env já existe. Confira a configuração do PostgreSQL.');
else {
    const texto = fs.readFileSync(path.join(__dirname, '../.env.example'), 'utf8');
    fs.writeFileSync(destino, texto.replace(/^JWT_SECRET=$/m, `JWT_SECRET=${randomBytes(48).toString('hex')}`), {flag:'wx', mode:0o600});
    console.log('.env criado. Edite DB_USER e DB_PASSWORD conforme o PostgreSQL.');
}
