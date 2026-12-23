const { AppError } = require('../utils/apiResponse');

const validateBody = (schema) => (req, _res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    const errors = result.error.issues.map((issue) => ({
      field: issue.path.join('.') || 'body',
      message: issue.message,
    }));
    const firstMessage = errors[0]?.message || 'Validation failed.';
    return next(new AppError(firstMessage, 400, errors));
  }

  req.body = result.data;
  next();
};

module.exports = { validateBody };

