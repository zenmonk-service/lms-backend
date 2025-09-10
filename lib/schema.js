let activeSchema = "public";

function setSchema(schema) {
  activeSchema = schema;
}

function getSchema() {
  return activeSchema;
}

module.exports = { setSchema, getSchema };