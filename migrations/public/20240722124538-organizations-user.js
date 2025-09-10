// migrations/202309090003-create-organization-users.js
"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("organization_user", {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      organization_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: "organization",
          key: "id",
        },
        onDelete: "CASCADE",
      },
      user_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: "user",
          key: "id",
        },
        onDelete: "CASCADE",
      }
    });

    await queryInterface.addConstraint("organization_user", {
      fields: ["organization_id", "user_id"],
      type: "unique",
      name: "organization_user_unique",
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable("organization_user");
  },
};
