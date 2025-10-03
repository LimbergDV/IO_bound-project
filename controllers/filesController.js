const fileService = require('../services/fileService.js');

exports.listFiles = (req, res) => {
  const files = fileService.listFiles();
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ files }));
};

exports.getFile = (req, res, fileName) => {
  fileService.readFile(fileName, res);
};

exports.streamFile = (req, res, fileName) => {
  fileService.streamFile(fileName, res);
};

exports.uploadFile = (req, res) => {
  fileService.saveFile(req, res);
};
