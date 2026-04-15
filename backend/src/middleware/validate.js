const { validationResult, matchedData } = require('express-validator');
const ApiError = require('../utils/apiError');

module.exports = (req, _res, next) => {
  const result = validationResult(req);

  if (!result.isEmpty()) {
    return next(new ApiError(422, 'Validation failed.', result.array()));
  }

  req.validated = matchedData(req, {
    locations: ['body', 'params', 'query'],
    includeOptionals: true,
  });

  return next();
};
