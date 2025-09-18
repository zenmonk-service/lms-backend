const { Op } = require("sequelize");
const { getSchema } = require("../lib/schema");
const db = require("../models");
const { BaseRepository } = require("./base-repository");
class LeaveBalanceRepository extends BaseRepository {
  constructor({ sequelize }) {
    super({
      sequelize,
      modelFactory: () => db.tenants.leave_balance.schema(getSchema()),
    });
  }

      async getLeaveBalanceByUUIDS(user_uuid, leave_type_uuid, transaction) {
        const criteria = {
            user_id: { [Op.eq]: this.getLiteralFrom('user', user_uuid, 'user_id') },
            leave_type_id: { [Op.eq]: this.getLiteralFrom('leave_type', leave_type_uuid) }
        };
        // const include = [
        //     {
        //         association: this.model.leave_type
        //     }
        // ];
        return this.findOne(criteria, [], undefined, {}, transaction);
    }

}

module.exports = {
  leaveBalanceRepository: new LeaveBalanceRepository({ sequelize: db.sequelize }),
};