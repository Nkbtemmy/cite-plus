import Joi from 'joi';

const validate = (schema) => (req, res, next) => {
  const { error } = schema.validate(req.body, { abortEarly: false });
  if (error) {
    const errors = error.details.map(d => d.message);
    return res.status(400).json({ error: 'Validation failed', details: errors });
  }
  next();
};

export const signUpSchema = validate(
  Joi.object({
    first_name: Joi.string().min(2).max(50).required(),
    last_name: Joi.string().min(2).max(50).required(),
    user_name: Joi.string().min(3).max(30).required(),
    email: Joi.string().email().required(),
    password: Joi.string().min(12).pattern(/[A-Z]/).pattern(/[a-z]/).pattern(/[0-9]/).required()
      .messages({
        'string.min': 'Password must be at least 12 characters',
        'string.pattern.base': 'Password must contain at least one uppercase letter, one lowercase letter, and one number'
      }),
    confirm_password: Joi.string().valid(Joi.ref('password')).required()
      .messages({ 'any.only': 'Passwords must match' }),
    telephone: Joi.string().allow('', null),
    country: Joi.string().allow('', null),
    city: Joi.string().allow('', null),
    birthdate: Joi.string().allow('', null),
    marital_status: Joi.string().allow('', null),
    gender: Joi.string().valid('male', 'female', 'other').allow('', null),
  })
);

export const loginSchema = validate(
  Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required(),
  })
);

export const forgotPasswordSchema = validate(
  Joi.object({
    email: Joi.string().email().required(),
  })
);

export const resetPasswordSchema = validate(
  Joi.object({
    password: Joi.string().min(12).pattern(/[A-Z]/).pattern(/[a-z]/).pattern(/[0-9]/).required()
      .messages({
        'string.min': 'Password must be at least 12 characters',
        'string.pattern.base': 'Password must contain at least one uppercase letter, one lowercase letter, and one number'
      }),
    confirmPassword: Joi.string().valid(Joi.ref('password')).required()
      .messages({ 'any.only': 'Passwords must match' }),
  })
);
