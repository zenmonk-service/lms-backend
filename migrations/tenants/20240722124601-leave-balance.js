"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, DataTypes) {
    await queryInterface.createTable(
      "leave_balance",
      {
        id: {
          type: DataTypes.INTEGER,
          primaryKey: true,
          autoIncrement: true,
          allowNull: false,
        },
        user_id: {
          type: DataTypes.INTEGER,
          allowNull: false,
          unique: "unique_index",
        },
        leave_type_id: {
          type: DataTypes.INTEGER,
          allowNull: false,
          unique: "unique_index",
        },
        leaves_allocated: {
          type: DataTypes.INTEGER,
          allowNull: false,
        },
        balance: {
          type: DataTypes.DECIMAL(10, 2),
          allowNull: false,
        },
        special_leave_allowance: {
          type: DataTypes.INTEGER,
          allowNull: true,
        },
        period: {
          type: DataTypes.STRING(7), 
          allowNull: false,
          unique: "unique_index",
        },
        is_sandwich_taken: {
          type: DataTypes.BOOLEAN,
          defaultValue :false,
          allowNull: false,
        },
        is_clubbing_taken: {
          type: DataTypes.BOOLEAN,
          defaultValue :false,
          allowNull: false,
        },
        createdAt: {
          type: DataTypes.DATE,
          field: "created_at",
          defaultValue: DataTypes.fn("now"),
          allowNull: false,
        },
        updatedAt: {
          type: DataTypes.DATE,
          field: "updated_at",
          defaultValue: DataTypes.fn("now"),
          allowNull: false,
        },
        deletedAt: {
          type: DataTypes.DATE,
          field: "deleted_at",
        },
      },
      {
        uniqueKeys: {
          unique_index: {
            fields: ["user_id", "leave_type_id", "period"],
          },
        },
      }
    );
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable("leave_balance");
  },
};
