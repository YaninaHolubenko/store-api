exports.up = async (knex) => {
  await knex.schema.raw(`
    CREATE UNIQUE INDEX IF NOT EXISTS categories_name_lower_unique
    ON categories (LOWER(name));
  `);
};

exports.down = async (knex) => {
  await knex.schema.raw(`
    DROP INDEX IF EXISTS categories_name_lower_unique;
  `);
};
