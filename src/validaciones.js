function validarTitulo(valor) {
  const titulo = typeof valor === 'string'
    ? valor.trim()
    : '';

  if (!titulo) {
    return { error: 'El título es obligatorio' };
  }

  if (titulo.length > 120) {
    return { error: 'El título no puede superar 120 caracteres' };
  }

  return { titulo };
}

module.exports = { validarTitulo };

