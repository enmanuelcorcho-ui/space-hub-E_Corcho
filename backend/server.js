// =================================================================
// SENA SPACEHUB - BACKEND API REST (Node.js + Express + JWT)
// Archivo: server.js
// FUNCIÓN: Servidor HTTP con endpoints protegidos por JWT, control de
// roles (RBAC), login, logout y CRUD completo del inventario de equipos.
// =================================================================
const express = require('express');
const jwt = require('jsonwebtoken');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'SENA_SPACEHUB_SECRET_KEY_2026_ADSO';

app.use(cors());
app.use(express.json());

// -----------------------------------------------------------------
// "Base de datos" en memoria (insumo académico del laboratorio SENA)
// -----------------------------------------------------------------
const USERS = [
  {
    id: 999,
    nombreCompleto: 'Ing. Roberto Gómez',
    email: 'roberto.gomez@sena.edu.co',
    password: 'admin123password',
    role: 'Administrador',
    ficha: null,
  },
  {
    id: 101,
    nombreCompleto: 'Ana María Fajardo',
    email: 'ana.fajardo@sena.edu.co',
    password: 'aprendiz123password',
    role: 'Aprendiz',
    ficha: '2879451',
  },
  {
    id: 202,
    nombreCompleto: 'Prof. Juan Carlos Pérez',
    email: 'instructor.perez@sena.edu.co',
    password: 'instructor123password',
    role: 'Instructor',
    ficha: null,
  },
];

let EQUIPOS = [
  { id: 1, placaSena: 'SENA-1001', marcaModelo: 'Lenovo ThinkPad L14 G3', ram: '16GB DDR4', ambiente: 'Ambiente 301 - ADSO', estado: 'Operativo' },
  { id: 2, placaSena: 'SENA-1002', marcaModelo: 'HP ProBook 440 G8', ram: '16GB DDR4', ambiente: 'Ambiente 302 - Redes', estado: 'En Mantenimiento' },
  { id: 3, placaSena: 'SENA-1003', marcaModelo: 'Dell Latitude 3420', ram: '32GB DDR5', ambiente: 'Ambiente 301 - ADSO', estado: 'Operativo' },
  { id: 4, placaSena: 'SENA-1004', marcaModelo: 'Lenovo ThinkPad L14 G3', ram: '16GB DDR4', ambiente: 'Ambiente 303 - Hardware', estado: 'Operativo' },
  { id: 5, placaSena: 'SENA-1005', marcaModelo: 'ASUS ExpertBook P2', ram: '8GB DDR4', ambiente: 'Taller Prototipado 3D', estado: 'Operativo' },
];

let PRESTAMOS = [
  { id: 1, ficha: '2879451', aprendiz: 'Ana María Fajardo', equipoPlaca: 'SENA-1001', hora: '08:00 AM', estado: 'Activo' },
  { id: 2, ficha: '2879451', aprendiz: 'Carlos Mendoza', equipoPlaca: 'SENA-1003', hora: '09:30 AM', estado: 'Activo' },
  { id: 3, ficha: '2879432', aprendiz: 'Jennifer Andrea', equipoPlaca: 'SENA-1004', hora: '10:15 AM', estado: 'Activo' },
];

let TICKETS = [
  { id: 1, placa: 'SENA-1002', prioridad: 'Alta', descripcion: 'Falla en el teclado y puerto HDMI intermitente', estado: 'Abierto' },
  { id: 2, placa: 'SENA-1005', prioridad: 'Media', descripcion: 'Batería no retiene carga más de 30 minutos', estado: 'Abierto' },
];

// -----------------------------------------------------------------
// Middleware: validación del token JWT
// -----------------------------------------------------------------
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({
      statusCode: 401,
      error: 'Unauthorized',
      message: 'Token JWT requerido en cabecera Authorization: Bearer <token>',
    });
  }

  jwt.verify(token, JWT_SECRET, (err, userPayload) => {
    if (err) {
      return res.status(401).json({
        statusCode: 401,
        error: 'Unauthorized',
        message: 'Token JWT inválido o expirado',
      });
    }
    req.user = userPayload;
    next();
  });
}

// -----------------------------------------------------------------
// Middleware: control de roles (RBAC)
// -----------------------------------------------------------------
function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        statusCode: 403,
        error: 'Forbidden',
        message: `Acceso denegado para el rol '${req.user?.role}'`,
      });
    }
    next();
  };
}

// -----------------------------------------------------------------
// Rutas: autenticación
// -----------------------------------------------------------------
app.post('/api/v1/auth/login', (req, res) => {
  const { email, password } = req.body;
  const user = USERS.find((u) => u.email === email && u.password === password);

  if (!user) {
    return res.status(401).json({
      statusCode: 401,
      error: 'Unauthorized',
      message: 'Credenciales inválidas',
    });
  }

  const accessToken = jwt.sign(
    {
      sub: user.id,
      name: user.nombreCompleto,
      email: user.email,
      role: user.role,
      ficha: user.ficha,
    },
    JWT_SECRET,
    { expiresIn: '8h' },
  );

  return res.json({
    statusCode: 200,
    message: 'Autenticación exitosa',
    accessToken,
    user: {
      id: user.id,
      nombreCompleto: user.nombreCompleto,
      email: user.email,
      role: user.role,
      ficha: user.ficha,
    },
  });
});

app.post('/api/v1/auth/register', (req, res) => {
  const { nombreCompleto, email, password, ficha, role } = req.body;

  if (!nombreCompleto || !email || !password) {
    return res.status(400).json({ statusCode: 400, message: 'Faltan campos obligatorios' });
  }

  const yaExiste = USERS.some((u) => u.email.toLowerCase() === email.toLowerCase());
  if (yaExiste) {
    return res.status(409).json({ statusCode: 409, message: `El correo ${email} ya está registrado` });
  }

  const rolesValidos = ['Aprendiz', 'Instructor'];
  const rolFinal = rolesValidos.includes(role) ? role : 'Aprendiz';

  const nuevoUsuario = {
    id: Date.now(),
    nombreCompleto,
    email,
    password,
    role: rolFinal,
    ficha: ficha || null,
  };

  // NOTA ACADÉMICA: esto vive en memoria (array USERS), igual que el resto
  // de la "base de datos" de este servidor. Se reinicia si reinicias Node.
  USERS.push(nuevoUsuario);

  return res.status(201).json({
    statusCode: 201,
    message: 'Usuario registrado exitosamente. Ya puedes iniciar sesión.',
    user: {
      id: nuevoUsuario.id,
      nombreCompleto: nuevoUsuario.nombreCompleto,
      email: nuevoUsuario.email,
      role: nuevoUsuario.role,
      ficha: nuevoUsuario.ficha,
    },
  });
});

app.post('/api/v1/auth/logout', authenticateToken, (req, res) => {
  return res.json({ statusCode: 200, message: 'Sesión cerrada exitosamente en el servidor' });
});

// -----------------------------------------------------------------
// Rutas: inventario de equipos (CRUD)
// -----------------------------------------------------------------
app.get('/api/v1/equipos', authenticateToken, (req, res) => {
  res.json(EQUIPOS);
});

app.get('/api/v1/equipos/:placaSena', authenticateToken, (req, res) => {
  const { placaSena } = req.params;
  const equipo = EQUIPOS.find((e) => e.placaSena.toUpperCase() === placaSena.toUpperCase());

  if (!equipo) {
    return res.status(404).json({ statusCode: 404, message: 'Equipo no encontrado' });
  }

  res.json(equipo);
});

app.post('/api/v1/equipos', authenticateToken, requireRole('Administrador'), (req, res) => {
  const { placaSena, marcaModelo, ram, ambiente, estado } = req.body;

  if (!placaSena || !marcaModelo) {
    return res.status(400).json({ statusCode: 400, message: 'Faltan campos obligatorios' });
  }

  const yaExiste = EQUIPOS.some((e) => e.placaSena.toUpperCase() === placaSena.toUpperCase());
  if (yaExiste) {
    return res.status(409).json({ statusCode: 409, message: `La placa ${placaSena} ya existe` });
  }

  const newEquipo = {
    id: Date.now(),
    placaSena: placaSena.toUpperCase(),
    marcaModelo,
    ram: ram || '16GB DDR4',
    ambiente: ambiente || 'Ambiente 301 - ADSO',
    estado: estado || 'Operativo',
  };

  EQUIPOS.unshift(newEquipo);
  res.status(201).json(newEquipo);
});

app.put('/api/v1/equipos/:placaSena', authenticateToken, requireRole('Administrador'), (req, res) => {
  const { placaSena } = req.params;
  const index = EQUIPOS.findIndex((e) => e.placaSena.toUpperCase() === placaSena.toUpperCase());

  if (index === -1) {
    return res.status(404).json({ statusCode: 404, message: 'Equipo no encontrado' });
  }

  EQUIPOS[index] = { ...EQUIPOS[index], ...req.body };
  res.json(EQUIPOS[index]);
});

app.delete('/api/v1/equipos/:placaSena', authenticateToken, requireRole('Administrador'), (req, res) => {
  const { placaSena } = req.params;
  const existia = EQUIPOS.some((e) => e.placaSena.toUpperCase() === placaSena.toUpperCase());

  if (!existia) {
    return res.status(404).json({ statusCode: 404, message: 'Equipo no encontrado' });
  }

  EQUIPOS = EQUIPOS.filter((e) => e.placaSena.toUpperCase() !== placaSena.toUpperCase());
  res.json({ message: `Equipo ${placaSena} eliminado con éxito` });
});

// -----------------------------------------------------------------
// Rutas: préstamos de equipos
// Cualquier usuario autenticado puede solicitar y registrar devoluciones,
// tal como se definió en el análisis funcional del proyecto (ambos roles).
// -----------------------------------------------------------------
app.get('/api/v1/prestamos', authenticateToken, (req, res) => {
  res.json(PRESTAMOS);
});

app.post('/api/v1/prestamos', authenticateToken, (req, res) => {
  const { ficha, aprendiz, equipoPlaca } = req.body;

  if (!aprendiz || !equipoPlaca) {
    return res.status(400).json({ statusCode: 400, message: 'Faltan campos obligatorios' });
  }

  const equipo = EQUIPOS.find((e) => e.placaSena.toUpperCase() === equipoPlaca.toUpperCase());
  if (!equipo) {
    return res.status(404).json({ statusCode: 404, message: `El equipo ${equipoPlaca} no existe` });
  }

  const yaPrestado = PRESTAMOS.some(
    (p) => p.equipoPlaca.toUpperCase() === equipoPlaca.toUpperCase() && p.estado === 'Activo',
  );
  if (yaPrestado) {
    return res.status(409).json({ statusCode: 409, message: `El equipo ${equipoPlaca} ya tiene un préstamo activo` });
  }

  const nuevoPrestamo = {
    id: Date.now(),
    ficha: ficha || req.user.ficha || 'N/A',
    aprendiz,
    equipoPlaca: equipo.placaSena,
    hora: new Date().toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' }),
    estado: 'Activo',
  };

  PRESTAMOS.unshift(nuevoPrestamo);
  res.status(201).json(nuevoPrestamo);
});

app.put('/api/v1/prestamos/:id/devolucion', authenticateToken, (req, res) => {
  const id = Number(req.params.id);
  const index = PRESTAMOS.findIndex((p) => p.id === id);

  if (index === -1) {
    return res.status(404).json({ statusCode: 404, message: 'Préstamo no encontrado' });
  }

  PRESTAMOS[index] = { ...PRESTAMOS[index], estado: 'Devuelto' };
  res.json(PRESTAMOS[index]);
});

// -----------------------------------------------------------------
// Rutas: ticketera de fallas
// Cualquier usuario autenticado puede reportar y resolver incidencias.
// -----------------------------------------------------------------
app.get('/api/v1/tickets', authenticateToken, (req, res) => {
  res.json(TICKETS);
});

app.post('/api/v1/tickets', authenticateToken, (req, res) => {
  const { placa, prioridad, descripcion } = req.body;

  if (!placa || !descripcion) {
    return res.status(400).json({ statusCode: 400, message: 'Faltan campos obligatorios' });
  }

  const nuevoTicket = {
    id: Date.now(),
    placa: placa.toUpperCase(),
    prioridad: prioridad || 'Media',
    descripcion,
    estado: 'Abierto',
  };

  TICKETS.unshift(nuevoTicket);
  res.status(201).json(nuevoTicket);
});

app.put('/api/v1/tickets/:id/resolver', authenticateToken, (req, res) => {
  const id = Number(req.params.id);
  const index = TICKETS.findIndex((t) => t.id === id);

  if (index === -1) {
    return res.status(404).json({ statusCode: 404, message: 'Ticket no encontrado' });
  }

  TICKETS[index] = { ...TICKETS[index], estado: 'Resuelto' };
  res.json(TICKETS[index]);
});

// -----------------------------------------------------------------
// Ruta: endpoint analítico para el Dashboard gerencial
// Calcula indicadores en caliente a partir de EQUIPOS, PRESTAMOS y TICKETS
// -----------------------------------------------------------------
app.get('/api/v1/dashboard/stats', authenticateToken, (req, res) => {
  const totalEquipos = EQUIPOS.length;
  const equiposOperativos = EQUIPOS.filter((e) => e.estado === 'Operativo').length;
  const equiposMantenimiento = EQUIPOS.filter((e) => e.estado === 'En Mantenimiento').length;
  const prestamosActivos = PRESTAMOS.filter((p) => p.estado === 'Activo').length;
  const prestamosDevueltos = PRESTAMOS.filter((p) => p.estado === 'Devuelto').length;

  const incidenciasAlta = TICKETS.filter((t) => t.estado === 'Abierto' && t.prioridad === 'Alta').length;
  const incidenciasMedia = TICKETS.filter((t) => t.estado === 'Abierto' && t.prioridad === 'Media').length;
  const incidenciasBaja = TICKETS.filter((t) => t.estado === 'Abierto' && t.prioridad === 'Baja').length;
  const ticketsResueltos = TICKETS.filter((t) => t.estado === 'Resuelto').length;

  // Ocupación por ambiente: % de equipos de ese ambiente actualmente prestados
  const ambientes = Array.from(new Set(EQUIPOS.map((e) => e.ambiente)));
  const laboratoriosOcupacion = ambientes.map((nombre) => {
    const equiposAmbiente = EQUIPOS.filter((e) => e.ambiente === nombre);
    const prestadosAmbiente = equiposAmbiente.filter((e) =>
      PRESTAMOS.some((p) => p.estado === 'Activo' && p.equipoPlaca === e.placaSena),
    ).length;
    const porcentaje = equiposAmbiente.length > 0
      ? Math.round((prestadosAmbiente / equiposAmbiente.length) * 100)
      : 0;
    return { nombre, porcentaje, activo: porcentaje > 0, totalEquipos: equiposAmbiente.length };
  });

  res.json({
    totalEquipos,
    equiposOperativos,
    equiposMantenimiento,
    prestamosActivos,
    prestamosDevueltos,
    tasaOcupacionGlobal: totalEquipos > 0 ? Math.round((prestamosActivos / totalEquipos) * 100) + '%' : '0%',
    incidencias: {
      total: incidenciasAlta + incidenciasMedia + incidenciasBaja,
      alta: incidenciasAlta,
      media: incidenciasMedia,
      baja: incidenciasBaja,
      resueltos: ticketsResueltos,
    },
    laboratoriosOcupacion,
  });
});

// -----------------------------------------------------------------
// Ruta de salud (útil para pruebas automatizadas)
// -----------------------------------------------------------------
app.get('/api/v1/health', (req, res) => {
  res.json({ status: 'ok', uptime: process.uptime() });
});

app.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en http://localhost:${PORT}/api/v1`);
});
