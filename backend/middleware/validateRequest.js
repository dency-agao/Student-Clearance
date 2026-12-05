import { validationResult } from "express-validator";
import ApiError from "../utils/ApiError.js";

/**
 * Checks the result of express-validator chains.
 * Place after validation chain middleware, before the controller.
 */
const validateRequest = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    const formattedErrors = errors.array().map((err) => ({
      field: err.path || err.param,
      message: err.msg,
    }));

    return next(new ApiError(422, "Validation failed. Please check your input.", formattedErrors));
  }

  next();
};

export default validateRequest;
