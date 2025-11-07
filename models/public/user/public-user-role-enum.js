const { ENUM } = require("../../../lib/enum");

class PublicUserRole extends ENUM {
  static ENUM = {
    SUPER_ADMIN: "superadmin",
    USER: "user",
  };
}
exports.PublicUserRole = PublicUserRole;
