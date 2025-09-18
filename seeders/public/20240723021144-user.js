"use strict";

const db = require("../../models");



const superAdminUser = {
  user_id: "a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11",
  name: "admin",
  email: "admin@admin.in",
  password: "admin",
  role: "super_admin",
  created_at: new Date(),
  updated_at: new Date(),
};

module.exports = {
  async up(queryInterface, Sequelize, schema) {
    await db.public.user.schema(schema).create(superAdminUser);
  },

  async down(queryInterface, Sequelize, schema) {
    await queryInterface.bulkDelete(
      { tableName: "user", schema },
      { user_id: superAdminUser.user_id }
    );
  },
};
