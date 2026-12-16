import Joi from 'joi';

export const createPlaylistSchema = Joi.object({
  name: Joi.string().required().messages({
    'any.required': 'Playlist name is required'
  }),
  description: Joi.string().allow('', null).optional()
});
