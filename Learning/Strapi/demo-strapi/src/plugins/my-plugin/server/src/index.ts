import bootstrap from './bootstrap';
import destroy from './destroy';
import register from './register';
import controllers from './controllers';
import routes from './routes';
import services from './services';

const plugin: Record<string, any> = {
  register,
  bootstrap,
  destroy,
  controllers,
  routes,
  services,
};
export default plugin;
