const { test } = require('node:test');
const assert = require('node:assert/strict');
const { validarReserva } = require('../src/validaciones');

const crearReserva = (fecha, hora) => ({
  nombre: 'Ana Pérez',
  telefono: '0991234567',
  servicio: 'Limpieza básica',
  fecha,
  hora,
  numeroComprobante: '123456789',
  banco: 'Banco de prueba',
});

test('rechaza una hora pasada cuando la cita es para hoy', () => {
  const ahora = new Date(2026, 10, 27, 12, 30);
  const resultado = validarReserva(crearReserva('2026-11-27', '08:00'), ahora);

  assert.equal(resultado.valido, false);
  assert.ok(resultado.errores.includes('La hora ya pasó para la fecha seleccionada.'));
});

test('permite una hora posterior en el mismo día', () => {
  const ahora = new Date(2026, 10, 27, 12, 30);
  const resultado = validarReserva(crearReserva('2026-11-27', '14:00'), ahora);

  assert.equal(resultado.valido, true);
});

test('permite horas anteriores para una fecha futura', () => {
  const ahora = new Date(2026, 10, 27, 12, 30);
  const resultado = validarReserva(crearReserva('2026-11-28', '08:00'), ahora);

  assert.equal(resultado.valido, true);
});

test('requiere número de comprobante y nombre del banco', () => {
  const resultado = validarReserva({
    ...crearReserva('2026-11-28', '08:00'),
    numeroComprobante: '',
    banco: '',
  }, new Date(2026, 10, 27, 12, 30));

  assert.equal(resultado.valido, false);
  assert.ok(resultado.errores.includes('Debe ingresar el número de comprobante.'));
  assert.ok(resultado.errores.includes('Debe ingresar el nombre del banco.'));
});
