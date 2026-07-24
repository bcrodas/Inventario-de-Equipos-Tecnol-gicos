const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const http = require('http').Server(app);
const hostname = '127.0.0.1';
const port = Number(process.env.PORT || 3000);

// Permite recibir datos en formato JSON desde el cliente.
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// CORS permite que el frontend pueda consumir este backend.
app.use(
  cors({
    origin: (process.env.CORS_ORIGINS || 'http://localhost:4200,http://localhost:19178').split(','),
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization']
  })
);

// Ruta simple para confirmar que el servidor esta vivo.
app.get('/health', (req, res) => {
  return res.status(200).json({ ok: true, service: 'backend-rest-equipos' });
});

// Carga todas las rutas de equipos.
app.use(require('./Routes/equipo'));

// Si llega un JSON mal escrito, responde con un error claro.
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ message: 'JSON invalido en el cuerpo de la peticion' });
  }
  next(err);
});

// Inicia el servidor en el puerto configurado.
http.listen(port, hostname, () => {
  console.log(`Server running at http://${hostname}:${port}/`);
});
