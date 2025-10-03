const url = require('url');
const filesController = require('../controllers/filesController');

module.exports = (req, res) => {
  const parsedUrl = url.parse(req.url, true);
  const { pathname } = parsedUrl;

  if (req.method === 'GET' && pathname === '/files') {
    return filesController.listFiles(req, res);
  }

  if (req.method === 'GET' && pathname.startsWith('/files/stream/')) {
    const fileName = pathname.split('/')[3];
    return filesController.streamFile(req, res, fileName);
  }

  if (req.method === 'GET' && pathname.startsWith('/files/')) {
    const fileName = pathname.split('/')[2];
    return filesController.getFile(req, res, fileName);
  }

  if (req.method === 'POST' && pathname === '/upload') {
    return filesController.uploadFile(req, res);
  }

  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'Ruta no encontrada' }));
};
