const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');

const db = require('../src/db');
db.iniciar(':memory:');

const app = require('../src/app');

let servidor;
let url;
let idReserva;
let idReservaOtraFecha;

before(async () => {
  servidor = app.listen(0, '127.0.0.1');
  await once(servidor, 'listening');
  url = `http://127.0.0.1:${servidor.address().port}/api/reservas`;
});

after(async () => {
  if (servidor?.listening) {
    await new Promise((resolver) => servidor.close(resolver));
  }

  db.cerrar();
});

const enviar = (datos) =>
  fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(datos),
  });

test('POST crea una reserva y responde 201', async () => {
  const respuesta = await enviar({
    nombre: 'Ana Pérez',
    telefono: '0991234567',
    servicio: 'Limpieza básica',
    fecha: '2099-12-31',
    hora: '14:00',
    notas: 'Prueba de integración',
    numeroComprobante: '123456789',
    banco: 'Banco de prueba',
  });

  assert.equal(respuesta.status, 201);

  const reserva = await respuesta.json();
  assert.equal(reserva.nombre, 'Ana Pérez');
  assert.equal(reserva.numeroComprobante, '123456789');
  assert.equal(reserva.banco, 'Banco de prueba');
  idReserva = reserva.id;
});

test('POST rechaza el mismo horario y fecha con 409', async () => {
  const respuesta = await enviar({
    nombre: 'Luis Pérez',
    telefono: '0997654321',
    servicio: 'Limpieza básica',
    fecha: '2099-12-31',
    hora: '14:00',
    notas: '',
    numeroComprobante: '987654321',
    banco: 'Banco de prueba',
  });

  assert.equal(respuesta.status, 409);
});

test('POST permite la misma hora en una fecha diferente', async () => {
  const respuesta = await enviar({
    nombre: 'Luis Pérez',
    telefono: '0997654321',
    servicio: 'Limpieza básica',
    fecha: '2099-12-30',
    hora: '14:00',
    notas: '',
    numeroComprobante: '123456789',
    banco: 'Banco de prueba',
  });

  assert.equal(respuesta.status, 201);
  idReservaOtraFecha = (await respuesta.json()).id;
});

test('GET devuelve las reservas guardadas', async () => {
  const respuesta = await fetch(url);
  assert.equal(respuesta.status, 200);

  const reservas = await respuesta.json();
  assert.equal(reservas.length, 2);
  assert.ok(reservas.some((reserva) => reserva.id === idReserva));
  const reserva = reservas.find((item) => item.id === idReserva);
  assert.equal(reserva.numeroComprobante, '123456789');
  assert.equal(reserva.banco, 'Banco de prueba');
});

test('POST rechaza una reserva inválida con 400', async () => {
  const respuesta = await enviar({
    nombre: 'Al',
    telefono: '123',
    servicio: '',
  });

  assert.equal(respuesta.status, 400);

  const cuerpo = await respuesta.json();
  assert.ok(cuerpo.errores.length > 0);
});

test('PUT cambia el estado de la reserva', async () => {
  const respuesta = await fetch(`${url}/${idReserva}/estado`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ estado: 'confirmada' }),
  });

  assert.equal(respuesta.status, 200);

  const reservas = await (await fetch(url)).json();
  const reserva = reservas.find((item) => item.id === idReserva);
  assert.equal(reserva.estado, 'confirmada');
});

test('DELETE elimina la reserva y responde 204', async () => {
  for (const id of [idReserva, idReservaOtraFecha]) {
    const respuesta = await fetch(`${url}/${id}`, { method: 'DELETE' });
    assert.equal(respuesta.status, 204);
  }

  const reservas = await (await fetch(url)).json();
  assert.equal(reservas.length, 0);
});