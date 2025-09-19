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

      async getFilteredLeaveRequests({ user_uuid, leave_type_uuid, manager_uuid, date, date_range, status }, { archive, page: pageOption, limit: limitOption }) {
        let criteria = {};
        let managerCriteria = {};
        let leaveTypeCriteria = {};
        let userCriteria = {};
        let paranoid = true;
        const { offset, limit, page } = new Paginator(pageOption, limitOption);

        if (status) criteria.status = { [Op.eq]: status };
        if (date) criteria.start_date = { [Op.eq]: date };
        if (date_range) criteria.start_date = { [Op.between]: date_range };
        if (leave_type_uuid) leaveTypeCriteria.uuid = { [Op.eq]: leave_type_uuid };
        if (manager_uuid) managerCriteria.user_id = { [Op.eq]: manager_uuid };
        if (user_uuid) userCriteria.user_id = { [Op.eq]: user_uuid };
        if (archive) paranoid = false;

        const include = [
            {
                association: this.model.user,
                where: userCriteria,
            },
            {
                association: this.model.leave_type,
                where: leaveTypeCriteria,
                attributes: ['name', "uuid"]
            },
            {
                association: this.model.managers,
                include: [
                    {
                        association: db.leave_request_manager.user,
                        where: managerCriteria,
                    },
                ]
            }
        ]
        const response = await this.findAndCountAll(criteria, include, offset, limit, [['updated_at', "DESC"]], paranoid);
        response.current_page = page + 1;
        response.per_page = limit;
        response.total = await this.count(criteria, { paranoid });
        return response;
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


        async createLeaveRequest(payload) {
        const { user_uuid, leave_type_uuid, start_date, end_date, reason, type, managers, range, leave_duration } = payload;
        const include = [
            {
                association: tdb.tenants.leave_request_manager.schema(getSchema()),
            }
        ];

        const leaveRequest = {
            user_id: this.getLiteralFrom('user', user_uuid, 'user_id'),
            leave_type_id: this.getLiteralFrom('leave_type', leave_type_uuid),
            start_date,
            end_date,
            reason,
            type,
            range,
            leave_duration,
            managers: managers.map(manager => (
                {
                    user_id: this.getLiteralFrom('user', manager, 'user_id')
                }
            ))
        }

        return this.create(leaveRequest, { include })
    }
}

module.exports = {
  leaveRequestRepository: new LeaveRequestRepository({ sequelize: db.sequelize }),
};
