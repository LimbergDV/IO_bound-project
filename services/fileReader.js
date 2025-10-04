const fs = require('fs');
const path = require('path');
const { storagePath } = require('./storage');

// Función para obtener el tipo MIME basado en la extensión del archivo
const getMimeType = (fileName) => {
    const ext = path.extname(fileName).toLowerCase();
    const mimeTypes = {
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.png': 'image/png',
      '.gif': 'image/gif',
      '.txt': 'text/plain',
      '.pdf': 'application/pdf',
      '.mp4': 'video/mp4',
      // Agrega más tipos según necesites
    };
    return mimeTypes[ext] || 'application/octet-stream';
  };
  
exports.listFiles = () => {
    return fs.readdirSync(storagePath);
  };
  
  exports.readFile = (fileName, res) => {
    console.log('fileName recibido:', fileName);
    const filePath = path.join(storagePath, fileName);
    console.log('filePath:', filePath);
    console.log('Archivo existe:', fs.existsSync(filePath));
    if (!fs.existsSync(filePath)) {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ error: 'Archivo no encontrado' }));
    }
    const mimeType = getMimeType(fileName);
    res.writeHead(200, {
      'Content-Type': mimeType,
      'Content-Disposition': `attachment; filename="${fileName}"`
    });
    fs.createReadStream(filePath).pipe(res);
  };
  
  exports.streamFile = (fileName, res) => {
    console.log('fileName recibido (stream):', fileName);
    const filePath = path.join(storagePath, fileName);
    console.log('filePath (stream):', filePath);
    console.log('Archivo existe (stream):', fs.existsSync(filePath));
    if (!fs.existsSync(filePath)) {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ error: 'Archivo no encontrado' }));
    }
    const mimeType = getMimeType(fileName);
    res.writeHead(200, {
      'Content-Type': mimeType,
      'Content-Disposition': `attachment; filename="${fileName}"`
    });
    const stream = fs.createReadStream(filePath, { highWaterMark: 64 * 1024 });
    stream.pipe(res);
  };