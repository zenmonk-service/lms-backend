let activeSchema = "public";

function setSchema(schema) {
  activeSchema = `organization_${schema}`;
}

function getSchema() {
  return activeSchema;
}

module.exports = { setSchema, getSchema };