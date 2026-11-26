exports.up = async (knex) => {
  await knex.schema.createTable("categories", (table) => {
    table.increments("id").primary();
    table.string("name", 255).notNullable().unique();
  });

  await knex.schema.alterTable("products", (table) => {
    table
      .integer("category_id")
      .unsigned()
      .references("id")
      .inTable("categories")
      .onDelete("SET NULL")
      .onUpdate("CASCADE")
      .index();
  });
};

exports.down = async (knex) => {
  await knex.schema.alterTable("products", (table) => {
    table.dropColumn("category_id");
  });
  await knex.schema.dropTableIfExists("categories");
};
