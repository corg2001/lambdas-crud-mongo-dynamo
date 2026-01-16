const yup = require("yup");

const CreateProductSchema = yup.object({
    name: yup.string().required(),
    price: yup.number().required()
});

const UpdateProductSchema = yup.object({
    name: yup.string().notRequired(),
    price: yup.number().notRequired()
});

module.exports = { CreateProductSchema, UpdateProductSchema };