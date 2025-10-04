const fs = require("fs");
const path = require("path");
const { Worker } = require("worker_threads");
const busboy = require("busboy");
const { storagePath } = require("./storage");


exports.saveFile = (req, res) => {
  try {
    if (!req) {
      throw new Error("El objeto req es undefined");
    }
    if (!req.headers) {
      throw new Error("No se encontraron headers en la solicitud");
    }
    console.log("Headers:", req.headers); // Muestra los headers

    const bb = busboy({ headers: req.headers });
    let fileNameSaved;

    bb.on("file", (_fieldname, file, filenameInfo) => {
      const filename = filenameInfo.filename || "unnamed_file";
      fileNameSaved = `${filename}`;
      const saveTo = path.join(storagePath, fileNameSaved);
      console.log("Guardando archivo en:", saveTo); // Depuración
      const writeStream = fs.createWriteStream(saveTo);

      file.pipe(writeStream);

      writeStream.on("finish", () => {
        console.log("Archivo guardado, iniciando worker"); // Depuración
        const worker = new Worker(
          path.join(__dirname, "../workers/workers.js"),
          {
            workerData: saveTo,
          }
        );

        worker.on("message", (msg) => {
          res.writeHead(201, { "Content-Type": "application/json" });
          res.end(
            JSON.stringify({
              message: "Archivo guardado",
              fileName: fileNameSaved,
              info: msg,
            })
          );
        });

        worker.on("error", (err) => {
          console.error("Error en worker:", err);
          res.writeHead(500, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ error: "Error procesando archivo" }));
        });
      });

      writeStream.on("error", (err) => {
        console.error("Error escribiendo archivo:", err);
        res.writeHead(500, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: "No se pudo guardar el archivo" }));
      });
    });

    bb.on("error", (err) => {
      console.error("Error en busboy:", err);
      res.writeHead(500, { "Content-Type": "application/json" });
      res.end(
        JSON.stringify({ error: "Error procesando request: " + err.message })
      );
    });

    req.pipe(bb);
  } catch (err) {
    console.error("Error inicializando busboy:", err);
    res.writeHead(500, { "Content-Type": "application/json" });
    res.end(
      JSON.stringify({ error: "Error inicializando busboy: " + err.message })
    );
  }
};
