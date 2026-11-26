exports.up = async (knex) => {
  await knex.schema.alterTable("users", (table) => {
    table.string("role", 20).notNullable().defaultTo("user");
  });
};

exports.down = async (knex) => {
  await knex.schema.alterTable("users", (table) => {
    table.dropColumn("role");
  });
};
