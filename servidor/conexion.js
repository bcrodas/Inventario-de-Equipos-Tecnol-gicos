require('dotenv').config();
const { Pool } = require('pg');

// Pool reutiliza conexiones para no abrir una nueva en cada consulta.
const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || '1234',
  database:
    process.env.DB_NAME ||
    process.env.DB_DATABASE ||
    'Inventario de Equipos Tecnologicos',
  port: Number(process.env.DB_PORT || 5432)
});

// Entrega una conexion lista para consultar la base de datos.
const getConnection = function(callback) {
  pool.connect(function(err, client, release) {
    if (err) {
      return callback(err);
    }
    callback(null, client, release);
  });
};

module.exports = getConnection;
