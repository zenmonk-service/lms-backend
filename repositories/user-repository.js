// repositories/user-repository.js
const { Op, where } = require("sequelize");
const { getSchema } = require("../lib/schema");
const db = require("../models");
const { BaseRepository } = require("./base-repository");
const { Paginator } = require("./common/pagination");
class UserRepository extends BaseRepository {
  constructor({ sequelize }) {
    super({
      sequelize,
      modelFactory: () => db.tenants.user.schema(getSchema()),
    });
  }

  async getFilteredUsers(
    {
      email,
      status,
      organization_uuid,
      role_uuid,
      department_uuid,
      child_uuid,
    },
    { archive, page: pageOption, limit: limitOption }
  ) {
    let criteria = {};
    const countAssociation = [];
    let paranoid = true;
    if (status) criteria.status = { [Op.eq]: status };
    if (email) criteria.email = { [Op.like]: `%${email}%` };
    if (archive) paranoid = false;
    const { offset, limit, page } = new Paginator(pageOption, limitOption);
    const include = [];
    if (organization_uuid) {
      include.push({
        association: this.model.organization,
        where: { uuid: { [Op.eq]: organization_uuid } },
        attributes: [],
      });
      countAssociation.push({
        association: this.model.organization,
        where: { uuid: { [Op.eq]: organization_uuid } },
        attributes: [],
      });
    }
    if (role_uuid)
      include.push({
        association: this.model.organization_role,
        where: { role_id: { [Op.eq]: this.getLiteralFrom("role", role_uuid) } },
        attributes: [],
      });
    if (department_uuid)
      include.push({
        association: this.model.department,
        where: { uuid: { [Op.eq]: department_uuid } },
        attributes: [],
      });
    // include.push({
    //   association: this.model.leave_balances,
    //   attributes: [],
    // });

    const response = await this.model.findAndCountAll({
      where: criteria,
      attributes: {
        // include: [
        //   [
        //     this.sequelize.fn(
        //       "SUM",
        //       this.sequelize.col("leave_balances.leaves_allocated")
        //     ),
        //     "total_allocated_leaves",
        //   ],
        //   [
        //     this.sequelize.fn(
        //       "SUM",
        //       this.sequelize.col("leave_balances.balance")
        //     ),
        //     "total_leave_balance",
        //   ],
        // ],
      },
      include,
      group: ["User.id"],
    });

    response.current_page = page + 1;
    response.per_page = limit;
    response.total = await this.count(
      {},
      { include: countAssociation, paranoid }
    );

    return response;
  }

  async getUserById(userId, withAssociations = true, transaction) {
    let criteria = { user_id: { [Op.eq]: userId } };
    // const include = this._getAssociation();
    return this.findOne(
      criteria,
      [],
      undefined,
      undefined,
      transaction
    );
  }
}

module.exports = {
  userRepository: new UserRepository({ sequelize: db.sequelize }),
};
