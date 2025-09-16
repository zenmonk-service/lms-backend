let activeSchema = "public";

function setSchema(schema) {
  if (schema) {
    activeSchema = `org_${schema}`;
  } else {
    activeSchema = "public";
  }
}

function getSchema() {
  return activeSchema;
}

module.exports = { setSchema, getSchema };
