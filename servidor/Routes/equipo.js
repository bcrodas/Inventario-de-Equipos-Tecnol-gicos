const express = require('express');
const router = express.Router();
const getConnection = require('../conexion');

// Convierte el codigo y valida que sea un entero positivo.
function parseCodigo(codigoRaw) {
  const codigo = Number(codigoRaw);
  if (!Number.isInteger(codigo) || codigo <= 0) {
    return null;
  }
  return codigo;
}

// consultar equipo por codigo
router.get('/equipo/:codigo', (req, res) => {
  const codigo = parseCodigo(req.params.codigo);

  if (codigo === null) {
    return res.status(400).json({ message: 'El codigo debe ser un numero entero positivo' });
  }

  getConnection(function(err, client, release) {
    if (err) {
      return res.status(500).json({ message: 'Error al obtener la conexion a la base de datos', error: err.message });
    }

    // Busca un equipo por su codigo en la tabla Equipo.
    client.query('SELECT * FROM public."Equipo" WHERE "Codigo" = $1', [codigo], function(queryErr, result) {
      release();

      if (queryErr) {
        return res.status(500).json({ message: 'Error al ejecutar la consulta', error: queryErr.message });
      }

      return res.status(200).json(result.rows);
    });
  });
});

// listar todos los equipos
router.get('/equipos', (req, res) => {
  getConnection(function(err, client, release) {
    if (err) {
      return res.status(500).json({ message: 'Error al obtener la conexion a la base de datos', error: err.message });
    }

    // Devuelve todos los equipos ordenados por codigo.
    client.query('SELECT * FROM public."Equipo" ORDER BY "Codigo" ASC', function(queryErr, result) {
      release();

      if (queryErr) {
        return res.status(500).json({ message: 'Error al ejecutar la consulta', error: queryErr.message });
      }

      return res.status(200).json(result.rows);
    });
  });
});

// registrar un nuevo equipo
router.post('/insertEquipo', (req, res) => {
  // Acepta nombres de campos en varios formatos para evitar errores del cliente.
  const data = {
    codigo: req.body.Codigo ?? req.body.codigo ?? req.body.codigoequipo,
    nombre: req.body.Nombre ?? req.body.nombre ?? req.body.nombreequipo,
    categoria: req.body.Categoria ?? req.body.categoria,
    laboratorio: req.body.Laboratorio ?? req.body.laboratorio,
    estado: req.body.Estado ?? req.body.estado ?? req.body.estadoequipo,
    responsable: req.body.Responsable ?? req.body.responsable
  };

  if (!data.codigo || !data.nombre || !data.categoria || !data.laboratorio || !data.estado || !data.responsable) {
    return res.status(400).json({
      message: 'Debe enviar Codigo, Nombre, Categoria, Laboratorio, Estado y Responsable'
    });
  }

  const codigo = parseCodigo(data.codigo);
  if (codigo === null) {
    return res.status(400).json({ message: 'Codigo debe ser un numero entero positivo' });
  }

  const estado = String(data.estado).trim();
  if (!estado) {
    return res.status(400).json({ message: 'Estado no puede estar vacio' });
  }

  // Inserta el nuevo equipo y devuelve el registro creado.
  const query =
    'INSERT INTO public."Equipo" ("Codigo", "Nombre", "Categoria", "Laboratorio", "Estado", "Responsable") VALUES ($1, $2, $3, $4, $5, $6) RETURNING *';
  const params = [
    codigo,
    data.nombre,
    data.categoria,
    data.laboratorio,
    estado,
    data.responsable
  ];

  getConnection(function(err, client, release) {
    if (err) {
      return res.status(500).json({ message: 'Error al obtener la conexion a la base de datos', error: err.message });
    }

    client.query(query, params, function(queryErr, result) {
      release();

      if (queryErr) {
        return res.status(500).json({ message: 'Error al ejecutar la consulta', error: queryErr.message });
      }

      return res.status(201).json({ message: 'Equipo insertado correctamente', equipo: result.rows[0] });
    });
  });
});

// actualizar solo el estado de un equipo
router.put('/equipo/:codigo/estado', (req, res) => {
  const codigo = parseCodigo(req.params.codigo);
  const estadoRaw = req.body.Estado ?? req.body.estado ?? req.body.estadoequipo;

  if (codigo === null) {
    return res.status(400).json({ message: 'El codigo debe ser un numero entero positivo' });
  }

  const estado = String(estadoRaw || '').trim();

  if (!estado) {
    return res.status(400).json({ message: 'Debe enviar el campo estadoequipo' });
  }

  const query =
    'UPDATE public."Equipo" SET "Estado" = $1 WHERE "Codigo" = $2 RETURNING *';

  getConnection(function(err, client, release) {
    if (err) {
      return res.status(500).json({ message: 'Error al obtener la conexion a la base de datos', error: err.message });
    }

    client.query(query, [estado, codigo], function(queryErr, result) {
      release();

      if (queryErr) {
        return res.status(500).json({ message: 'Error al ejecutar la consulta', error: queryErr.message });
      }

      if (result.rows.length === 0) {
        return res.status(404).json({ message: 'Equipo no encontrado' });
      }

      // Devuelve el equipo ya actualizado.
      return res.status(200).json({ message: 'Estado actualizado correctamente', equipo: result.rows[0] });
    });
  });
});

module.exports = router;
