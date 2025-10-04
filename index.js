const cluster = require('cluster');
const http = require('http');
const os = require('os');
const process = require('process');
const routes = require('./routes/routes');

const numCPUs = os.availableParallelism ? os.availableParallelism() : os.cpus().length;

if (cluster.isPrimary) {
  console.log(`Procesos principales: ${process.pid} corriendo con ${numCPUs} workers...`);

  let numReqs = 0;

  // Mostrar el número total de peticiones cada segundo
  setInterval(() => {
    console.log(`Peticiones totales: ${numReqs}`);
  }, 1000);

  // Recibir mensajes desde los workers
  const messageHandler = (msg) => {
    if (msg.cmd === 'notifyRequest') {
      numReqs++;
    }
  };

  // Crear un worker por cada CPU y espera mensajes de notifyRequest
  for (let i = 0; i < numCPUs; i++) {
    const worker = cluster.fork();
    worker.on('message', messageHandler);
  }

  // Reiniciar workers muertos
  cluster.on('exit', (worker) => {
    console.log(`Worker ${worker.process.pid} murió. Creando otro...`);
    const newWorker = cluster.fork();
    newWorker.on('message', messageHandler);
  });

} else {
  const server = http.createServer(async (req, res) => {
    try {
      await routes(req, res);
      // Notificar al proceso principal que se manejó una petición
      process.send({ cmd: 'notifyRequest' });
    } catch (err) {
      console.error(`Error en worker ${process.pid}:`, err);
      res.statusCode = 500;
      res.end('Error interno del servidor');
    }
  });

  server.listen(3000, () => {
    console.log(`Worker ${process.pid} escuchando en http://localhost:3000`);
  });

  // Cierre limpio del servidor
  process.on('SIGTERM', () => {
    console.log(`Worker ${process.pid} cerrando...`);
    server.close(() => process.exit(0));
  });
}
