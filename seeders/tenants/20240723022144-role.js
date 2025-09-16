"use strict";

const roles = [
  {
    name: "Super Admin",
    description: "Full system access with ability to manage everything.",
    role_level: 1,
  },
  {
    name: "Admin",
    description: "Can manage users, roles, and permissions.",
    role_level: 2,
  },
  {
    name: "Teacher",
    description: "Can create and manage digital resources for their subjects.",
    role_level: 3,
  },
  {
    name: "Student",
    description: "Can view and interact with assigned digital resources.",
    role_level: 3,
  },
];

module.exports = {
  async up(queryInterface, Sequelize, schema) {
    await queryInterface.bulkInsert({ tableName: "role", schema }, roles);
  },

  async down(queryInterface, Sequelize, schema) {
    await queryInterface.bulkDelete({ tableName: "role", schema }, null);
  },
};
