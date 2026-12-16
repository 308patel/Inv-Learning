// src/middlewares/role-proxy.js
'use strict';

module.exports = (config, { strapi }) => {
    return async (ctx, next) => {
        const url = ctx.request.url;
        const method = ctx.request.method;

        if (
            method === 'GET' &&
            url.includes('plugin::users-permissions.role')
        ) {
            // Match single role: /...role/SOME_ID
            const singleMatch = url.match(
                /plugin::users-permissions\.role\/([^?/]+)/
            );

            try {
                if (singleMatch) {
                    const roleId = singleMatch[1];
                    const role = await strapi
                        .plugin('users-permissions')
                        .service('role')
                        .findOne(roleId);

                    ctx.status = 200;
                    ctx.body = { data: role || null, meta: {} };
                } else {
                    // List all roles
                    const roles = await strapi
                        .plugin('users-permissions')
                        .service('role')
                        .find();

                    ctx.status = 200;
                    ctx.body = {
                        data: roles,
                        meta: { pagination: { total: roles.length } },
                    };
                }
            } catch (e) {
                // Return empty gracefully instead of crashing
                ctx.status = 200;
                ctx.body = { data: null, meta: {} };
            }

            return; // Do NOT call next()
        }

        await next();
    };
};