const { getSchema } = require("../lib/schema");
const db = require("../models");
const { BaseRepository } = require("./base-repository");

class RolePermissionRepository extends BaseRepository {
  constructor({ sequelize }) {
    super({
      sequelize,
      modelFactory: () => db.tenants.role_permission.schema(getSchema()),
    });
  }

  async bulkCreateRolePermissions(payload, transaction) {
    return this.bulkCreate(payload, {
      transaction,
      updateOnDuplicate: ["action"],
    });
  }
}

module.exports = {
  rolePermissionRepository: new RolePermissionRepository({
    sequelize: db.sequelize,
  }),
};
