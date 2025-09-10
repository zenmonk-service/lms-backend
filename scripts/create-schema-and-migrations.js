const { Umzug, SequelizeStorage } = require("umzug");
const {
  baseSequelize,
  getSequelizeForSchema,
} = require("../config/db-connection");
const { DataTypes, Sequelize } = require("sequelize");
const { sequelize } = require("../models");

exports.createSchemaAndRunMigrations = async (schema) => {
  await sequelize.query(`CREATE SCHEMA IF NOT EXISTS "${schema}"`);

  const migrator = new Umzug({
    migrations: {
      glob: "migrations/tenants/*.js",
      resolve: ({ name, path }) => {
        const migration = require(path);
        return {
          name,
          up: async ({ context }) => migration.up(context, Sequelize, schema),
          down: async ({ context }) =>
            migration.down(context, Sequelize, schema),
        };
      },
    },
    context: sequelize.getQueryInterface(),
    storage: new SequelizeStorage({ sequelize }),
    logger: console,
  });

  await migrator.up();
};
