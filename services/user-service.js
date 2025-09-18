const { setSchema } = require("../lib/schema");
const { NotFoundError, UnauthorizedError } = require("../middleware/error");
const db = require("../models");
const { organizationRepository } = require("../repositories/organization-repository");
const { publicUserRepository } = require("../repositories/public-user-repository");
const { transactionRepository } = require("../repositories/transaction-repository");
const { userRepository } = require("../repositories/user-repository");

exports.createUser = async (payload) => {
  const organizationUuid =
    payload.params.organization_uuid || payload.headers["org_uuid"];

  const transaction = await transactionRepository.startTransaction();

  try {
    setSchema(process.env.DB_PUBLIC_SCHEMA);

    const organization_id = await publicUserRepository.getLiteralFrom(
      "organization",
      organizationUuid,
      "uuid"
    );

    if (!organization_id) {
      throw new Error(`Organization with uuid ${organizationUuid} not found`);
    }

    const user = await publicUserRepository.create(
      {
        name: payload.body.name,
        email: payload.body.email,
        password: payload.body.password,
        role: payload.body.role,
      },
      { transaction }
    );

    await user.addOrganization(organization_id, { transaction });

    setSchema(organizationUuid);

    const role_id = await userRepository.getLiteralFrom(
      "role",
      payload.body.role_uuid,
      "uuid"
    );

    await userRepository.create(
      {
        ...payload.body,
        role_id,
      },
      { transaction }
    );

      await transactionRepository.commitTransaction(transaction);

    return user;
  } catch (error) {
      await transactionRepository.rollbackTransaction(transaction);
    console.log("Transaction rolled back due to error: ", error);
    throw error;
  }
};


exports.getFilteredUsers = async (payload) => {
  let {
    status,
    email = "",
    archive = false,
    page = 1,
    limit = 10,
    role_uuid,
  } = payload.query;

  return userRepository.getFilteredUsers(
    {
      email,
      status,
      role_uuid,
    },
    { archive, page, limit }
  );
};

exports.listUserOrganizations = async (payload) => {
  const { user_id } = payload.params;
    const organizations = await organizationRepository.findAll({}, [
      {
        model: db.public.user,
        where: { user_id },
        through: { attributes: [] },
        attributes: [],
      },
    ]);
    return organizations;
 
};

exports.verifyUser = async (payload) => {
  const { email, password } = payload.body;
  console.log('email: ', email);
  const publicUser = await publicUserRepository.findOne({ email: email });

  if (!publicUser) {
    throw new NotFoundError(
      "User not found",
      "User with provided email not found"
    );
  }

  const isVerified = await publicUser.matchPassword(password);

  if (!isVerified) {
    throw new UnauthorizedError(
      "Invalid credentials",
      "Invalid email or password"
    );
  }

  return publicUser;
};

exports.updatePassword = async (payload) => {
  const { user_uuid } = payload.params;
  const { password } = payload.body;

  const user = await publicUserRepository.findOne({ user_id: user_uuid });

  if (!user) {
    throw new NotFoundError(
      "User not found",
      "User with provided id not found"
    );
  }

  await user.updatePassword(password);
  return user.save();
};
