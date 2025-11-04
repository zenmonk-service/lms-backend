const { Op } = require("sequelize");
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

  _getAssociation() {
    const include = [
      {
        association: this.model.role,
      },
      // {
      //   association: this.model.personal_detail,
      // },
      // {
      //   association: this.model.profile_image,
      // },
    ];
    return include;
  }

  async getFilteredUsers(
    { email, status, role_uuid },
    { archive, page: pageOption, limit: limitOption, search }
  ) {
    let criteria = {};
    const countAssociation = [];
    let paranoid = true;
    if (status) criteria.status = { [Op.eq]: status };
    if (email) criteria.email = { [Op.like]: `%${email}%` };
    if (search) {
      criteria[Op.or] = [
        { name: { [Op.iLike]: `%${search}%` } },
        { email: { [Op.iLike]: `%${search}%` } },
      ];
    }
    if (archive) paranoid = false;
    const { offset, limit, page } = new Paginator(pageOption, limitOption);
const include = [
  {
    association: this.model.role,
    model: db.tenants.role.schema(getSchema()), 
  },
];
    // if (role_uuid)
    //   include.push({
    //     association: this.model.organization_role,
    //     where: { role_id: { [Op.eq]: this.getLiteralFrom("role", role_uuid) } },
    //     attributes: [],
    //   });

    const response = await this.model.findAndCountAll({
      where: criteria,
      include,
      offset,
      limit,
    });

    response.current_page = page + 1;
    response.per_page = limit;
    response.total = await this.count(
      {},
      { include: countAssociation, paranoid }
    );

    console.log("✌️response --->", response);
    return response;
  }

  async getUserById(userId, withAssociations = true, transaction) {
    let criteria = { user_id: { [Op.eq]: userId } };
    const include = this._getAssociation();
    return this.findOne(
      criteria,
      withAssociations ? include : [],
      undefined,
      undefined,
      transaction
    );
  }
}

module.exports = {
  userRepository: new UserRepository({ sequelize: db.sequelize }),
};
