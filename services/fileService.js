const fs = require('fs');
const path = require('path');
const { Worker } = require('worker_threads');

const storagePath = path.join(__dirname, '../storage');

if (!fs.existsSync(storagePath)) {
  fs.mkdirSync(storagePath, { recursive: true });
}

exports.listFiles = () => {
  return fs.readdirSync(storagePath);
};

exports.readFile = (fileName, res) => {
  const filePath = path.join(storagePath, fileName);
  if (!fs.existsSync(filePath)) {
    res.writeHead(404, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ error: 'Archivo no encontrado' }));
  }
  res.writeHead(200, { 'Content-Type': 'application/octet-stream' });
  fs.createReadStream(filePath).pipe(res);
};

exports.streamFile = (fileName, res) => {
  const filePath = path.join(storagePath, fileName);
  if (!fs.existsSync(filePath)) {
    res.writeHead(404, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ error: 'Archivo no encontrado' }));
  }
  res.writeHead(200, { 'Content-Type': 'application/octet-stream' });
  const stream = fs.createReadStream(filePath, { highWaterMark: 64 * 1024 });
  stream.pipe(res);
};

exports.saveFile = (req, res) => {
  const filePath = path.join(storagePath, `file_${Date.now()}.txt`);
  const writeStream = fs.createWriteStream(filePath);

  req.pipe(writeStream);

  req.on('end', () => {
    // Usar un worker para procesar el archivo (ej. calcular tamaño o hash)
    const worker = new Worker(path.join(__dirname, '../workers/fileWorker.js'), {
      workerData: filePath
    });

    worker.on('message', (msg) => {
      res.writeHead(201, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ message: 'Archivo guardado', info: msg }));
    });
  });
};
