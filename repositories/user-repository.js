// repositories/user-repository.js
const { getSchema } = require("../lib/schema");
const db = require("../models");
const { BaseRepository } = require("./base-repository");

class UserRepository extends BaseRepository {
  constructor({ sequelize }) {
    super({
      sequelize,
      modelFactory: () => db.tenants.user.schema(getSchema()),
    });
  }
}

// export a single instance
module.exports = {
  userRepository: new UserRepository({ sequelize: db.sequelize }),
};
