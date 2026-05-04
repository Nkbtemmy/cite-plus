import Joi from 'joi';

const validate = (schema) => (req, res, next) => {
  const { error } = schema.validate(req.body, { abortEarly: false, allowUnknown: false });
  if (error) {
    const errors = error.details.map(d => d.message);
    return res.status(400).json({ error: 'Validation failed', details: errors });
  }
  next();
};

export const signUpSchema = validate(
  Joi.object({
    firstName: Joi.string().min(2).max(50).required(),
    lastName: Joi.string().min(2).max(50).required(),
    email: Joi.string().email().required(),
    password: Joi.string().min(8).required()
      .messages({ 'string.min': 'Password must be at least 8 characters' }),
    phone: Joi.string().allow('', null),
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
    password: Joi.string().min(8).required(),
    confirmPassword: Joi.string().valid(Joi.ref('password')).required()
      .messages({ 'any.only': 'Passwords must match' }),
  })
);

export const resendVerificationSchema = validate(
  Joi.object({
    email: Joi.string().email().required(),
  })
);

export const plannerApplicationSchema = validate(
  Joi.object({
    bio: Joi.string().min(50).required(),
    yearsExperience: Joi.number().integer().min(0).required(),
    specializations: Joi.array().items(Joi.string().min(2)).min(1).required(),
    languages: Joi.array().items(Joi.string().min(2)).min(1).required(),
    regionsOfOperation: Joi.array().items(Joi.string().min(2)).min(1).required(),
    motivationLetter: Joi.string().min(100).required(),
    phone: Joi.string().allow('', null),
    portfolioUrl: Joi.string().uri().allow('', null),
    websiteUrl: Joi.string().uri().allow('', null),
    linkedinUrl: Joi.string().uri().allow('', null),
    companyName: Joi.string().allow('', null),
  })
);
