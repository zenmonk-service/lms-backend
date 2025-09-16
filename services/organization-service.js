const {
  createSchemaAndRunMigrations,
} = require("../scripts/create-schema-and-migrations");
const {
  organizationRepository,
} = require("../repositories/organization-repository");
const { runSeeders } = require("../scripts/run-seeders");
const { userRepository } = require("../repositories/user-repository");
const { NotFoundError } = require("../middleware/error");
const db = require("../models");
const { getSchema } = require("../lib/schema");

exports.CreateOrganizationService = async (payload) => {
  const organization = await organizationRepository.create(payload);
  const schemaName = organization.getOrganizationSchemaName();

  await createSchemaAndRunMigrations(schemaName);
  await runSeeders(schemaName);
};

exports.loggedInOrganization = async (payload) => {
  const { email } = payload.body;

  const include = [
    {
      model: db.tenants.role.schema(getSchema()),
      as: "role",

      include: [
        {
          model: db.tenants.role_permission.schema(getSchema()),
          as: "role_permissions",

          include: [
            {
              model: db.tenants.permission.schema(getSchema()),
              as: "permission",
            },
          ],
        },
      ],
    },
  ];
  const userData = await userRepository.findOne({ email }, include);

  if (!userData) {
    throw new NotFoundError(
      "User not found",
      "User with provided email not found"
    );
  }

  return userData;
};
