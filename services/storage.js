const fs = require('fs');
const path = require('path');

const storagePath = path.join(__dirname, '../storage');

// Crear la carpeta storage si no existe
if (!fs.existsSync(storagePath)) fs.mkdirSync(storagePath, { recursive: true });

exports.storagePath = storagePath;

exports.listFiles = () => fs.readdirSync(storagePath);
