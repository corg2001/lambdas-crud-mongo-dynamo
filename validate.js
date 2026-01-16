const validate = (body, schema) => {
  return schema.validateSync(body);
};

module.exports = { validate };