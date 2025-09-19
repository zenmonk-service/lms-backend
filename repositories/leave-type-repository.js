const { getSchema } = require("../lib/schema");
const db = require("../models");
const { BaseRepository } = require("./base-repository");
const { Paginator } = require("./common/pagination");
class LeaveTypeRepository extends BaseRepository {
  constructor({ sequelize }) {
    super({
      sequelize,
      modelFactory: () => db.tenants.leave_type.schema(getSchema()),
    });
  }

  async getFilteredLeaveTypes(
    { code },
    { order_type, order_column, page: pageOption, limit: limitOption }
  ) {
    const { offset, limit, page } = new Paginator(pageOption, limitOption);
    let criteria = {};
    if (code) criteria.code = { [Op.iLike]: `%${code}%` };
    const order = [[order_column, order_type]];

    const response = await this.findAndCountAll(
      criteria,
      [],
      offset,
      limit,
      order
    );
    response.current_page = page + 1;
    response.per_page = limit;
    response.total = await this.count();
    return response;
  }
}

module.exports = {
  leaveTypeRepository: new LeaveTypeRepository({ sequelize: db.sequelize }),
};
