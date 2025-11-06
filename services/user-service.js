const { Op } = require("sequelize");
const { setSchema } = require("../lib/schema");
const { NotFoundError, UnauthorizedError } = require("../middleware/error");
const db = require("../models");
const { Paginator } = require("../repositories/common/pagination");
const {
  organizationRepository,
} = require("../repositories/organization-repository");
const {
  publicUserRepository,
} = require("../repositories/public-user-repository");
const { userRepository } = require("../repositories/user-repository");
const {
  transactionRepository,
} = require("../repositories/transaction-repository");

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

    const user = await publicUserRepository.upsert(
      { email: payload.body.email },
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
      payload.body.role,
      "uuid"
    );

    await userRepository.create(
      {
        ...payload.body,
        role_id,
        user_id: user.user_id,
      },
      { transaction }
    );

    await transactionRepository.commitTransaction(transaction);

    return user;
  } catch (error) {
    await transactionRepository.rollbackTransaction(transaction);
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
  console.log("payload.query: ", payload.query);

  return userRepository.getFilteredUsers(
    {
      email,
      status,
      role_uuid,
    },
    { archive, page, limit }
  );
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

exports.updateUser = async (payload) => {
  const { user_id } = payload.params;
  const { name, email } = payload.body;
  const payload = {};
  if(name) payload.name= name;
  if(email) payload.email= email;
  
  await userRepository.update({ user_id }, payload);

  setSchema(process.env.DB_PUBLIC_SCHEMA);

  await publicUserRepository.update({ user_id }, payload);
};
