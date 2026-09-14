// =================================================================
// Archivo: backend/test/api.test.js
// Suite de pruebas end-to-end contra el servidor real (sin mocks).
// Requiere que el servidor esté corriendo en API_URL antes de ejecutar.
// Ejecutar con: npm test  (equivale a: node test/api.test.js)
// =================================================================
const API_URL = process.env.API_URL || 'http://localhost:3000/api/v1';

let pasaron = 0;
let fallaron = 0;

function assert(condicion, mensaje) {
  if (condicion) {
    pasaron += 1;
    console.log(`  ✔ ${mensaje}`);
  } else {
    fallaron += 1;
    console.error(`  ✘ ${mensaje}`);
  }
}

async function solicitar(endpoint, options = {}) {
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });

  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await response.json() : null;

  return { status: response.status, data };
}

async function login(email, password) {
  const { status, data } = await solicitar('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  return { status, data };
}

async function run() {
  console.log(`\nSENA SpaceHub · Pruebas end-to-end contra ${API_URL}\n`);

  // -----------------------------------------------------------------
  console.log('1) Autenticación');
  const admin = await login('roberto.gomez@sena.edu.co', 'admin123password');
  assert(admin.status === 200, 'Login de Administrador responde 200');
  assert(!!admin.data?.accessToken, 'Login de Administrador devuelve accessToken');
  assert(admin.data?.user?.role === 'Administrador', 'El rol devuelto es Administrador');

  const aprendiz = await login('ana.fajardo@sena.edu.co', 'aprendiz123password');
  assert(aprendiz.status === 200, 'Login de Aprendiz responde 200');
  assert(aprendiz.data?.user?.role === 'Aprendiz', 'El rol devuelto es Aprendiz');

  const instructor = await login('instructor.perez@sena.edu.co', 'instructor123password');
  assert(instructor.status === 200, 'Login de Instructor responde 200');

  const invalido = await login('correo@falso.com', 'claveincorrecta');
  assert(invalido.status === 401, 'Login con credenciales inválidas responde 401');

  console.log('\n1b) Registro de usuarios nuevos');
  const correoNuevo = `prueba.${Date.now()}@sena.edu.co`;
  const registro = await solicitar('/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      nombreCompleto: 'Usuario De Prueba',
      email: correoNuevo,
      password: 'clavePrueba123',
      ficha: '9999999',
      role: 'Aprendiz',
    }),
  });
  assert(registro.status === 201, 'POST /auth/register responde 201');
  assert(registro.data?.user?.email === correoNuevo, 'El usuario creado tiene el correo enviado');

  const registroDuplicado = await solicitar('/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      nombreCompleto: 'Otro Nombre',
      email: correoNuevo,
      password: 'otraClave123',
    }),
  });
  assert(registroDuplicado.status === 409, 'Registrar un correo ya existente responde 409');

  const loginConNuevoUsuario = await login(correoNuevo, 'clavePrueba123');
  assert(loginConNuevoUsuario.status === 200, 'El usuario recién registrado puede iniciar sesión');
  assert(loginConNuevoUsuario.data?.user?.role === 'Aprendiz', 'El nuevo usuario tiene el rol Aprendiz asignado');

  const tokenAdmin = admin.data.accessToken;
  const tokenAprendiz = aprendiz.data.accessToken;

  // -----------------------------------------------------------------
  console.log('\n2) Lectura del inventario');
  const sinToken = await solicitar('/equipos');
  assert(sinToken.status === 401, 'GET /equipos sin token responde 401');

  const listaAdmin = await solicitar('/equipos', {
    headers: { Authorization: `Bearer ${tokenAdmin}` },
  });
  assert(listaAdmin.status === 200, 'GET /equipos con token responde 200');
  assert(Array.isArray(listaAdmin.data) && listaAdmin.data.length >= 5, 'El inventario trae al menos 5 equipos');

  const detalle = await solicitar('/equipos/SENA-1001', {
    headers: { Authorization: `Bearer ${tokenAdmin}` },
  });
  assert(detalle.status === 200, 'GET /equipos/:placaSena responde 200');
  assert(detalle.data?.placaSena === 'SENA-1001', 'El detalle devuelve la placa correcta');

  // -----------------------------------------------------------------
  console.log('\n3) RBAC: un Aprendiz no puede crear equipos');
  const placaPrueba = `SENA-TEST-${Date.now()}`;
  const creacionAprendiz = await solicitar('/equipos', {
    method: 'POST',
    headers: { Authorization: `Bearer ${tokenAprendiz}` },
    body: JSON.stringify({
      placaSena: placaPrueba,
      marcaModelo: 'Equipo de Prueba',
      ram: '16GB DDR4',
      ambiente: 'Ambiente de Pruebas',
      estado: 'Operativo',
    }),
  });
  assert(creacionAprendiz.status === 403, 'POST /equipos con rol Aprendiz responde 403');

  // -----------------------------------------------------------------
  console.log('\n4) CRUD completo como Administrador');
  const creacion = await solicitar('/equipos', {
    method: 'POST',
    headers: { Authorization: `Bearer ${tokenAdmin}` },
    body: JSON.stringify({
      placaSena: placaPrueba,
      marcaModelo: 'Equipo de Prueba',
      ram: '16GB DDR4',
      ambiente: 'Ambiente de Pruebas',
      estado: 'Operativo',
    }),
  });
  assert(creacion.status === 201, 'POST /equipos como Administrador responde 201');
  assert(creacion.data?.placaSena === placaPrueba.toUpperCase(), 'El equipo creado tiene la placa esperada');

  const duplicado = await solicitar('/equipos', {
    method: 'POST',
    headers: { Authorization: `Bearer ${tokenAdmin}` },
    body: JSON.stringify({
      placaSena: placaPrueba,
      marcaModelo: 'Duplicado',
    }),
  });
  assert(duplicado.status === 409, 'POST /equipos con placa duplicada responde 409');

  const actualizacion = await solicitar(`/equipos/${placaPrueba}`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${tokenAdmin}` },
    body: JSON.stringify({ estado: 'En Mantenimiento' }),
  });
  assert(actualizacion.status === 200, 'PUT /equipos/:placaSena responde 200');
  assert(actualizacion.data?.estado === 'En Mantenimiento', 'El estado se actualizó correctamente');

  const eliminacionAprendiz = await solicitar(`/equipos/${placaPrueba}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${tokenAprendiz}` },
  });
  assert(eliminacionAprendiz.status === 403, 'DELETE con rol Aprendiz responde 403');

  const eliminacion = await solicitar(`/equipos/${placaPrueba}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${tokenAdmin}` },
  });
  assert(eliminacion.status === 200, 'DELETE /equipos/:placaSena como Administrador responde 200');

  const verificacionBorrado = await solicitar(`/equipos/${placaPrueba}`, {
    headers: { Authorization: `Bearer ${tokenAdmin}` },
  });
  assert(verificacionBorrado.status === 404, 'El equipo eliminado ya no existe (404)');

  // -----------------------------------------------------------------
  console.log('\n5) Préstamos: cualquier usuario autenticado puede operar');
  const sinTokenPrestamos = await solicitar('/prestamos');
  assert(sinTokenPrestamos.status === 401, 'GET /prestamos sin token responde 401');

  const listaPrestamos = await solicitar('/prestamos', {
    headers: { Authorization: `Bearer ${tokenAprendiz}` },
  });
  assert(listaPrestamos.status === 200, 'GET /prestamos con token responde 200');
  assert(Array.isArray(listaPrestamos.data) && listaPrestamos.data.length >= 3, 'Hay al menos 3 préstamos de ejemplo');

  const nuevoPrestamo = await solicitar('/prestamos', {
    method: 'POST',
    headers: { Authorization: `Bearer ${tokenAprendiz}` },
    body: JSON.stringify({
      ficha: '2879451',
      aprendiz: 'Ana María Fajardo',
      equipoPlaca: 'SENA-1002',
    }),
  });
  assert(nuevoPrestamo.status === 201, 'POST /prestamos como Aprendiz responde 201 (rol libre)');
  assert(nuevoPrestamo.data?.estado === 'Activo', 'El préstamo se crea en estado Activo');

  const prestamoDuplicado = await solicitar('/prestamos', {
    method: 'POST',
    headers: { Authorization: `Bearer ${tokenAdmin}` },
    body: JSON.stringify({
      ficha: '999',
      aprendiz: 'Otro Aprendiz',
      equipoPlaca: 'SENA-1002',
    }),
  });
  assert(prestamoDuplicado.status === 409, 'POST /prestamos con equipo ya prestado responde 409');

  const devolucion = await solicitar(`/prestamos/${nuevoPrestamo.data.id}/devolucion`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${tokenAprendiz}` },
  });
  assert(devolucion.status === 200, 'PUT /prestamos/:id/devolucion responde 200');
  assert(devolucion.data?.estado === 'Devuelto', 'El préstamo queda marcado como Devuelto');

  const devolucionInexistente = await solicitar('/prestamos/999999/devolucion', {
    method: 'PUT',
    headers: { Authorization: `Bearer ${tokenAdmin}` },
  });
  assert(devolucionInexistente.status === 404, 'Devolución de préstamo inexistente responde 404');

  // -----------------------------------------------------------------
  console.log('\n6) Ticketera: cualquier usuario autenticado puede operar');
  const sinTokenTickets = await solicitar('/tickets');
  assert(sinTokenTickets.status === 401, 'GET /tickets sin token responde 401');

  const listaTickets = await solicitar('/tickets', {
    headers: { Authorization: `Bearer ${tokenAprendiz}` },
  });
  assert(listaTickets.status === 200, 'GET /tickets con token responde 200');
  assert(Array.isArray(listaTickets.data) && listaTickets.data.length >= 2, 'Hay al menos 2 tickets de ejemplo');

  const nuevoTicket = await solicitar('/tickets', {
    method: 'POST',
    headers: { Authorization: `Bearer ${tokenAprendiz}` },
    body: JSON.stringify({
      placa: 'SENA-1003',
      prioridad: 'Baja',
      descripcion: 'Mouse con doble clic intermitente',
    }),
  });
  assert(nuevoTicket.status === 201, 'POST /tickets como Aprendiz responde 201 (rol libre)');
  assert(nuevoTicket.data?.estado === 'Abierto', 'El ticket se crea en estado Abierto');

  const resolucion = await solicitar(`/tickets/${nuevoTicket.data.id}/resolver`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${tokenAdmin}` },
  });
  assert(resolucion.status === 200, 'PUT /tickets/:id/resolver responde 200');
  assert(resolucion.data?.estado === 'Resuelto', 'El ticket queda marcado como Resuelto');

  const resolucionInexistente = await solicitar('/tickets/999999/resolver', {
    method: 'PUT',
    headers: { Authorization: `Bearer ${tokenAdmin}` },
  });
  assert(resolucionInexistente.status === 404, 'Resolver ticket inexistente responde 404');

  // -----------------------------------------------------------------
  console.log('\n7) Logout');
  const logout = await solicitar('/auth/logout', {
    method: 'POST',
    headers: { Authorization: `Bearer ${tokenAdmin}` },
  });
  assert(logout.status === 200, 'POST /auth/logout responde 200');

  // -----------------------------------------------------------------
  console.log(`\nResultado: ${pasaron} pasaron, ${fallaron} fallaron\n`);

  if (fallaron > 0) {
    process.exit(1);
  }
}

run().catch((err) => {
  console.error('Error inesperado ejecutando las pruebas:', err);
  process.exit(1);
});
