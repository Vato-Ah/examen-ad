exports.seed = async function(knex) {
  await knex('paises').del();
  await knex('paises').insert([
    { nombre: 'Ecuador', capital: 'Quito', idioma: 'Español', moneda: 'Dólar' },
    { nombre: 'Colombia', capital: 'Bogotá', idioma: 'Español', moneda: 'Peso' },
    { nombre: 'Perú', capital: 'Lima', idioma: 'Español', moneda: 'Sol' },
    { nombre: 'Chile', capital: 'Santiago', idioma: 'Español', moneda: 'Peso' },
    { nombre: 'Argentina', capital: 'Buenos Aires', idioma: 'Español', moneda: 'Peso' },
    { nombre: 'México', capital: 'Ciudad de México', idioma: 'Español', moneda: 'Peso' },
    { nombre: 'España', capital: 'Madrid', idioma: 'Español', moneda: 'Euro' },
    { nombre: 'Estados Unidos', capital: 'Washington D.C.', idioma: 'Inglés', moneda: 'Dólar' },
    { nombre: 'Brasil', capital: 'Brasilia', idioma: 'Portugués', moneda: 'Real' },
    { nombre: 'Canadá', capital: 'Ottawa', idioma: 'Inglés/Francés', moneda: 'Dólar Canadiense' }
  ]);
};