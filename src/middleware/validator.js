const Joi = require('joi');
const { AppError } = require('./errorHandler');

const schemas = {
  createPrescription: Joi.object({
    appointment_id: Joi.number().integer().positive().required(),
    patient_id: Joi.number().integer().positive().required(),
    doctor_id: Joi.number().integer().positive().required(),
    medications: Joi.array().items(Joi.object({
      name: Joi.string().required(),
      dosage: Joi.string().required(),
      frequency: Joi.string().required(),
      duration: Joi.string().required()
    })).min(1).required(),
    diagnosis: Joi.string().max(1000).optional(),
    notes: Joi.string().max(2000).optional()
  }),
  searchQuery: Joi.object({
    doctor_id: Joi.number().integer().positive(),
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(100).default(10)
  })
};

const validate = (schemaName) => {
  return (req, res, next) => {
    const schema = schemas[schemaName];
    if (!schema) return next(new AppError('Validation schema not found', 500));

    const dataToValidate = req.method === 'GET' ? req.query : req.body;
    const { error, value } = schema.validate(dataToValidate, { abortEarly: false, stripUnknown: true });

    if (error) {
      const message = error.details.map(detail => detail.message).join(', ');
      return next(new AppError(message, 400, 'VALIDATION_ERROR'));
    }

    if (req.method === 'GET') req.query = value;
    else req.body = value;
    next();
  };
};

module.exports = { validate };
