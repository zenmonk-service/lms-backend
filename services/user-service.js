const { setSchema } = require("../lib/schema");
const { NotFoundError, UnauthorizedError } = require("../middleware/error");
const {
  publicUserRepository,
} = require("../repositories/public-user-repository");
const { userRepository } = require("../repositories/user-repository");
const {
  transactionRepository,
} = require("../repositories/transaction-repository");
const {
  leaveTypeRepository,
} = require("../repositories/leave-type-repository");
const {
  leaveBalanceRepository,
} = require("../repositories/leave-balance-repository");
const { Op } = require("sequelize");
const { sequelize } = require("../config/db-connection");

exports.createUser = async (payload) => {
  const organizationUuid =
  payload.params.organization_uuid || payload.headers["org_uuid"];
  console.log('organizationUuid: ', organizationUuid);

  const transaction = await transactionRepository.startTransaction();

  try {
    setSchema(process.env.DB_PUBLIC_SCHEMA);

    const organization_id = await publicUserRepository.getLiteralFrom(
      "organization",
      organizationUuid,
      "uuid"
    );
    // console.log('organization_id: ', organization_id);

    if (!organization_id) {
      throw new Error(`Organization with uuid ${organizationUuid} not found`);
    }

    let user = await publicUserRepository.findOne({
      email: payload.body.email,
    });

    if (!user) {
      user = await publicUserRepository.create(
        {
          email: payload.body.email,
          name: payload.body.name,
          password: payload.body.password,
          role: payload.body.role,
        },
        { transaction }
      );
    }
    await user.addOrganization(organization_id, { transaction });
    console.log('user: ', user);
    setSchema(organizationUuid);

    const role_id = await userRepository.getLiteralFrom(
      "role",
      payload.body.role_uuid,
      "uuid"
    );

    user = await userRepository.create(
      {
        ...payload.body,
        role_id,
        user_id: user.user_id,
      },
      { transaction }
    );

    const leaveTypes = await leaveTypeRepository.findAll({
      [Op.and]: [
        {
          applicable_for: {
            type: "role",
          },
        },
        sequelize.literal(
          `'${payload.body.role_uuid}' = ANY (SELECT jsonb_array_elements_text("applicable_for"->'value'))`
        ),
      ],
    });
    console.log('leaveTypes: ', leaveTypes);
    const leaveBalancesPayload = leaveTypes.map((leaveType) => ({
      user_id: user.id,
      leave_type_id: leaveType.id,
      balance: leaveType.getLeaveCount(),
      leaves_allocated: leaveType.getLeaveCount(),
    }));

    await leaveBalanceRepository.bulkCreate(leaveBalancesPayload, {transaction});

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
    search = "",
  } = payload.query;

  return userRepository.getFilteredUsers(
    {
      email,
      status,
      role_uuid,
    },
    { archive, page, limit, search }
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
  const { user_uuid } = payload.params;
  const { name, email, role } = payload.body;
  const role_id = await userRepository.getLiteralFrom("role", role, "uuid");

  const data = {};
  if (name) data.name = name;
  if (email) data.email = email;
  if (role) data.role_id = role_id;

  await userRepository.update({ user_id: user_uuid }, data);

  setSchema(process.env.DB_PUBLIC_SCHEMA);

  await publicUserRepository.update({ user_id: user_uuid }, data);
};

exports.getUserByEmail = async (payload) => {
  const { email } = payload.query;
  if (!email) {
    return res.status(400).json({ message: "Email is required" });
  }
  setSchema(process.env.DB_PUBLIC_SCHEMA);

  return publicUserRepository.findOne({ email });
};

exports.activateUser = async (payload) => {
  const { user_uuid } = payload.params;

  const user = await publicUserRepository.findOne({ user_id: user_uuid });

  if (!user)
    throw new NotFoundError(
      "User not found",
      "User with provided uuid not found"
    );

  user.activate();

  return user.save();
};

exports.deactivateUser = async (payload) => {
  const { user_uuid } = payload.params;

  const user = await publicUserRepository.findOne({ user_id: user_uuid });

  if (!user)
    throw new NotFoundError(
      "User not found",
      "User with provided uuid not found"
    );

  user.deactivate();

  return user.save();
};
