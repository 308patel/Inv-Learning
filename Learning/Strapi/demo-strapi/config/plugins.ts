import type { Core } from '@strapi/strapi';

const config = ({ env }: Core.Config.Shared.ConfigParams): Core.Config.Plugin => ({
    seo: {
        enabled: true,
    },
    'my-plugin': {
        enabled: true,
        resolve: './src/plugins/my-plugin',
    },
    'content-manager': {
        enabled: true,
        config: {
            // Allow users-permissions role to be accessed via content manager
        },
    },
    'jodit-editor': {
        enabled: true,
    },
});

export default config;
