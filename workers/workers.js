const { parentPort, workerData } = require('worker_threads');
const fs = require('fs');

fs.stat(workerData, (err, stats) => {
  if (err) {
    parentPort.postMessage({
       error: 'Error procesando archivo',
       details: err
       });
  } else {
    parentPort.postMessage({ 
      file: workerData, 
      size: stats.size, 
      created: stats.birthtime 
    });
  }
});
