const versionOne = (routeName) => `/api/v1/${routeName}`;
const authRoutes = require('../modules/auth/routes/auth.routes.js');
const UserAuthRoutes = require('../modules/user/routes/auth.user.routes.js');
const userRoutes = require('../modules/user/routes/user.routes.js');
const productRoutes = require('../modules/product/routes/product.routes.js');

module.exports = (app) => {
  app.use(versionOne('auth'), new authRoutes());
  app.use(versionOne('user/auth'), new UserAuthRoutes());
  app.use(versionOne('user'), new userRoutes());
  app.use(versionOne('product'), new productRoutes());
};