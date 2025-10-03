require('dotenv').config();
const http = require('http');

const PORT = process.env.PORT || 3000;

// Crear el servidor
const server = http.createServer((req, res) => {
  res.writeHead(200, { "Content-Type": "text/plain" });
  res.end("Servidor funcionando sin Express 🚀");
});

// Iniciar el servidor
server.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
