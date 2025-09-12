let activeSchema = "public";

function setSchema(schema) {
  activeSchema = `org_${schema}`;
}

function getSchema() {
  return activeSchema;
}

module.exports = { setSchema, getSchema };