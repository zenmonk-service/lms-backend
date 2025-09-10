const {
  createSchemaAndRunMigrations,
} = require("../scripts/create-schema-and-migrations");
const {
  organizationRepository,
} = require("../repositories/organization-repository");

exports.CreateOrganizationService = async (payload) => {
  const organization = await organizationRepository.create(payload);
  const schemaName = organization.getOrganizationSchemaName();

  await createSchemaAndRunMigrations(schemaName);
};


