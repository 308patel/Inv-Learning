import Joi from 'joi';

export const createAlbumSchema = Joi.object({
  title: Joi.string().required().messages({
    'any.required': 'Album title is required'
  }),
  coverUrl: Joi.string().required().messages({
    'any.required': 'Album cover URL is required'
  })
});
