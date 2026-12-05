const { validarTitulo } = require('../src/validaciones');

describe('Pruebas unitarias de validacion', () => {
  test('Acepta un titulo valido', () => {
    expect(validarTitulo('Estudiar DevOps'))
      .toEqual({ titulo: 'Estudiar DevOps' });
  });

  test('Elimina espacios innecesarios', () => {
    expect(validarTitulo('  Estudiar  '))
      .toEqual({ titulo: 'Estudiar' });
  });

  test('Rechaza un titulo vacio', () => {
    expect(validarTitulo(''))
      .toEqual({ error: 'El título es obligatorio' });
  });

  test('Rechaza un valor que no sea texto', () => {
    expect(validarTitulo(123))
      .toEqual({ error: 'El título es obligatorio' });
  });

  test('Rechaza titulos mayores de 120 caracteres', () => {
    expect(validarTitulo('a'.repeat(121)))
      .toEqual({
        error: 'El título no puede superar 120 caracteres'
      });
  });

  test('Acepta un titulo de 120 caracteres', () => {
    const titulo = 'a'.repeat(120);

    expect(validarTitulo(titulo))
      .toEqual({ titulo });
  });
});