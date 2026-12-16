import Joi from 'joi';

export const createTrackSchema = Joi.object({
  title: Joi.string().required().messages({
    'any.required': 'Track title is required'
  }),
  duration: Joi.number().integer().positive().required().messages({
    'any.required': 'Duration is required',
    'number.positive': 'Duration must be a positive number'
  }),
  audioUrl: Joi.string().required().messages({
    'any.required': 'Audio URL is required'
  }),
  coverUrl: Joi.string().allow('', null).optional(),
  genre: Joi.string().allow('', null).optional(),
  albumId: Joi.number().integer().allow(null).optional()
});

export const updateTrackSchema = Joi.object({
  title: Joi.string().optional(),
  duration: Joi.number().integer().positive().optional(),
  audioUrl: Joi.string().optional(),
  coverUrl: Joi.string().allow('', null).optional(),
  genre: Joi.string().allow('', null).optional(),
  albumId: Joi.number().integer().allow(null).optional()
});
