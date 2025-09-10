const { setSchema } = require("../lib/schema");
const {
  BadRequestError,
  ForbiddenError,
  NotFoundError,
  UnauthorizedError,
} = require("../middleware/error");
const db = require("../models");
const {
  organizationRepository,
} = require("../repositories/organization-repository");
const {
  publicUserRepository,
} = require("../repositories/public-user-repository");
const { userRepository } = require("../repositories/user-repository");

exports.createUserService = async (payload) => {
  const { organization_uuid } = payload.body;

  try {
    const organization = await organizationRepository.findOne(
      { uuid: organization_uuid },
      [],
      true,
      ["id"]
    );

    if (!organization) {
      throw new Error(`Organization with uuid ${organization_uuid} not found`);
    }

    const user = await publicUserRepository.create({
      name: payload.body.name,
      email: payload.body.email,
      password: payload.body.password,
      role: payload.body.role,
    });

    await user.addOrganization(organization.id);

    setSchema(payload.headers["schema-name"]);

    await userRepository.create(payload.body);
  } catch (error) {
    console.log(error);
  }
};

exports.listUserOrganizations = async (payload) => {
  const { user_id } = payload.params;
  try {
    const organizations = await organizationRepository.findAll({}, [
      {
        model: db.public.user,
        where: { user_id },
        through: { attributes: [] },
        attributes: [],
      },
    ]);
    return organizations;
  } catch (error) {
    console.log(error);
    throw error;
  }
};

exports.verifyUser = async (payload) => {
  const { email, password } = payload.body;
  const publicUser = await publicUserRepository.findOne({ email: email });

  if (!publicUser) {
    throw new NotFoundError(
      "User not found",
      "User with provided email not found"
    );
  }

  const isVerified = await publicUser.verifyPassword(password);

  if (!isVerified) {
    throw new UnauthorizedError(
      "Invalid credentials",
      "Invalid email or password"
    );
  }

  return publicUser;
};
