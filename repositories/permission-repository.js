const { getSchema } = require("../lib/schema");
const db = require("../models");
const { BaseRepository } = require("./base-repository");

class PermissionRepository extends BaseRepository {
 constructor({ sequelize }) {
    super({
      sequelize,
      modelFactory: () => db.tenants.permission.schema(getSchema()),
    });
  }

  async getAllPermissions() {
    return this.findAll();
  }
}

module.exports = {
  permissionRepository: new PermissionRepository({
    sequelize: db.sequelize,
  }),
};
