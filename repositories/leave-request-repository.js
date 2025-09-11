const { getSchema } = require("../lib/schema");
const db = require("../models");
const { BaseRepository } = require("./base-repository");
class LeaveRequestRepository extends BaseRepository {
  constructor({ sequelize }) {
    super({
      sequelize,
      modelFactory: () => db.tenants.leave_request.schema(getSchema()),
    });
  }

      async getLeaveRequestByUUID(leaveRequestUUID, transaction) {
        let criteria = { uuid: { [Op.eq]: leaveRequestUUID } }
        const include = [
            // {
            //     association: this.model.user,
            //     include: [
            //         {
            //             association: db.user.organization,
            //         },
            //         {
            //             association: db.user.organization_role,
            //             include: [
            //                 {
            //                     association: db.organization_role.role,
            //                 }
            //             ]
            //         }
            //     ]
            // },
            {
                association: this.model.leave_type,
                include: [
                    {
                        association: db.leave_type.leave_balances,
                        where: {
                            user_id: {
                                [Op.eq]: this.sequelize.col('user.id')
                            }
                        }
                    }
                ]
            },
            {
                association: this.model.managers,
                include: [
                    {
                        association: db.leave_request_manager.user,
                        include: [
                            {
                                association: db.user.organization,
                            },
                            {
                                association: db.user.organization_role,
                                include: [
                                    {
                                        association: db.organization_role.role,
                                    }
                                ]
                            }
                        ]
                    },
                ]
            }
        ]
        const leaveRequest = await this.findOne(criteria, include, undefined, undefined, transaction)
        leaveRequest.leave_balance = leaveRequest.leave_type.leave_balances[0]
        delete leaveRequest.leave_type.leave_balances
        return leaveRequest;
    }
}

module.exports = {
  leaveRequestRepository: new LeaveRequestRepository({ sequelize: db.sequelize }),
};
