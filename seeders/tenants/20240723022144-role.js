"use strict";

const roles = [
  {
    uuid: "11111111-1111-1111-1111-111111111111",
    name: "Super Admin",
    description: "Full system access with ability to manage everything.",
    role_level: 1,
  },
  {
    uuid: "22222222-2222-2222-2222-222222222222",
    name: "Admin",
    description: "Can manage users, roles, and permissions.",
    role_level: 2,
  },
  {
    uuid: "33333333-3333-3333-3333-333333333333",
    name: "Teacher",
    description: "Can create and manage digital resources for their subjects.",
    role_level: 3,
  },
  {
    uuid: "44444444-4444-4444-4444-444444444444",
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
    await queryInterface.bulkDelete(
      { tableName: "role", schema },
      { uuid: roles.map((r) => r.uuid) }
    );
  },
};
