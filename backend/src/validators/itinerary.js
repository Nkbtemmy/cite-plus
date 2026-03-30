import Joi from 'joi';

const validate = (schema) => (req, res, next) => {
  const { error } = schema.validate(req.body, { abortEarly: false });
  if (error) {
    const errors = error.details.map(d => d.message);
    return res.status(400).json({ error: 'Validation failed', details: errors });
  }
  next();
};

export const createItinerarySchema = validate(
  Joi.object({
    title: Joi.string().min(3).max(200).required(),
    description: Joi.string().min(10).max(2000).required(),
    max_people: Joi.number().integer().min(1).max(1000).required(),
    status: Joi.string().valid('Public', 'Private', 'Draft').default('Draft'),
    start_date: Joi.string().required(),
    end_date: Joi.string().required(),
    location: Joi.string().allow('', null),
    difficulty: Joi.string().valid('easy', 'moderate', 'hard', 'expert').allow('', null),
    price: Joi.number().min(0).allow(null),
    currency: Joi.string().default('RWF'),
    category: Joi.string().allow('', null),
    image_url: Joi.string().uri().allow('', null),
    requirements: Joi.array().items(Joi.string()).allow(null),
  })
);

export const createEventSchema = validate(
  Joi.object({
    site: Joi.string().required(),
    day: Joi.number().integer().min(1).required(),
    activities: Joi.string().required(),
    time: Joi.string().allow('', null),
    notes: Joi.string().allow('', null),
  })
);

export const createActivitySchema = validate(
  Joi.object({
    title: Joi.string().min(3).max(200).required(),
    description: Joi.string().min(10).max(2000).required(),
    type: Joi.string().valid('hiking', 'cultural_visit', 'adventure', 'city_tour', 'wildlife', 'water_sport', 'camping', 'photography', 'culinary', 'other').required(),
    location: Joi.string().required(),
    date: Joi.string().required(),
    end_date: Joi.string().allow('', null),
    max_participants: Joi.number().integer().min(1).max(10000).required(),
    price: Joi.number().min(0).default(0),
    currency: Joi.string().default('RWF'),
    difficulty: Joi.string().valid('easy', 'moderate', 'hard', 'expert').default('moderate'),
    duration: Joi.string().allow('', null),
    meeting_point: Joi.string().allow('', null),
    requirements: Joi.array().items(Joi.string()).default([]),
    included: Joi.array().items(Joi.string()).default([]),
    excluded: Joi.array().items(Joi.string()).default([]),
    image_url: Joi.string().uri().allow('', null),
    contact_phone: Joi.string().allow('', null),
    contact_email: Joi.string().email().allow('', null),
  })
);

export const subscribeActivitySchema = validate(
  Joi.object({
    participants: Joi.number().integer().min(1).max(50).default(1),
    notes: Joi.string().max(500).allow('', null),
    contact_phone: Joi.string().allow('', null),
  })
);