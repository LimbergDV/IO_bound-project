const cluster = require('cluster');
const http = require('http');
const os = require('os');
const routes = require('./routes/routes');

const numCPUs = os.cpus().length;

if (cluster.isMaster) {
  console.log(`Master ${process.pid} corriendo...`);

  // Crear un worker por cada CPU
  for (let i = 0; i < numCPUs; i++) {
    cluster.fork();
  }

  cluster.on('exit', (worker) => {
    console.log(`Worker ${worker.process.pid} murió. Creando otro...`);
    cluster.fork();
  });

} else {
  const server = http.createServer((req, res) => {
    routes(req, res);
  });

  server.listen(3000, () => {
    console.log(`Worker ${process.pid} escuchando en http://localhost:3000`);
  });
}
