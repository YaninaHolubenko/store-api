exports.up = async (knex) => {
  await knex.schema.alterTable("products", (table) => {
    table.integer("category_id").nullable().alter();
  });
  await knex.raw("ALTER TABLE products ALTER COLUMN category_id DROP DEFAULT");
};

exports.down = async (knex) => {
  await knex.schema.alterTable("products", (table) => {
    table.integer("category_id").notNullable().defaultTo(0).alter();
  });
};
