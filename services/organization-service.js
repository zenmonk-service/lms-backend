const {
  createSchemaAndRunMigrations,
} = require("../scripts/create-schema-and-migrations");
const {
  organizationRepository,
} = require("../repositories/organization-repository");
const {
  validatingQueryParameters,
} = require("../lib/validate-query-parameters");
const { Paginator } = require("../repositories/common/pagination");

exports.getFilteredOrganizations = async (payload) => {
  payload = await validatingQueryParameters(payload);
  let {
    page: pageOption = 1,
    limit: limitOption = 10,
    order: order_type,
    order_column,
  } = payload.query;
  const { offset, limit, page } = new Paginator(pageOption, limitOption);
  const include = [
    {
      association: db.public.organization.users,
    },
  ];
  const order = [[order_column, order_type]];

  const response = await organizationRepository.findAndCountAll(
    {},
    include,
    offset,
    limit,
    order,
    paranoid,
    attributes
  );
  response.current_page = page + 1;
  response.per_page = limit;
  response.total = await this.count({}, { paranoid });
  return response;
};

exports.createOrganization = async (payload) => {
const { createSchemaAndRunMigrations } = require("../scripts/create-schema-and-migrations");
const { organizationRepository } = require("../repositories/organization-repository");
const { runSeeders } = require("../scripts/run-seeders");

exports.CreateOrganizationService = async (payload) => {
  const organization = await organizationRepository.create(payload);
  const schemaName = organization.getOrganizationSchemaName();

  await createSchemaAndRunMigrations(schemaName);
  await runSeeders(schemaName);
};
