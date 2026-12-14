exports.up = function(knex) {
  return knex.schema.createTable('paises', function(table) {
    table.increments('id').primary();
    table.string('nombre', 100).notNullable();
    table.string('capital', 100).notNullable();
    table.string('idioma', 50).notNullable();
    table.string('moneda', 50).notNullable();
  });
};

exports.down = function(knex) {
  return knex.schema.dropTable('paises');
};