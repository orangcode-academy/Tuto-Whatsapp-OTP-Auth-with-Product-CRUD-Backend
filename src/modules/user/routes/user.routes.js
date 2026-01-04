/**
 * @User 
 */


const ParentRoute = require("../../../routes/route.parent")
const SwaggerRouteBuilder = require("../../../shared/lib/swagger/SwaggerRouteBuilder")
module.exports = class UserRoutes extends ParentRoute {

  constructor() {
    super()



    // UserAuthMiddlewares Middleware initialization 
    const _userauthmiddlewares = new(require("../../user/middlewares/auth.user.middlewares"))();

    // Controller initialization 
    const usercontroller = new(require("../../user/controllers/user.controller"))();

    // Initialize the express router
    const router = this.express.Router();

    /**
     * @swagger
     * tags:
     *   name: User
     *   description: User management 
     */
    const swaggerBuilder = new SwaggerRouteBuilder('User');


    // Route: Get List of User
    swaggerBuilder.addRoute('/api/v1/user', 'get', 'Get list of user', ['User'])
      .addQueryParam('perPage', 'string', 'the perPage of user', false)
      .addQueryParam('page', 'string', 'the page of user', false)
      .addQueryParam('firstName', 'string', 'the firstName of user', false)
      .addQueryParam('lastName', 'string', 'the lastName of user', false)
      .addQueryParam('phoneNumber', 'string', 'the phoneNumber of user', false)
      .addQueryParam('identity', 'string', 'the identity of user', false)
      .addResponse(200, 'A list of user', '#/components/schemas/UserPaginationResponse');

    router.route("/").get(
      this.use(usercontroller.findAll));



    // Route: Get User Profile
    swaggerBuilder.addRoute('/api/v1/user/profile', 'get', 'Get current profile', ['User'])
      .addResponse(200, 'One User', '#/components/schemas/GetUserProfileResponse');

    router.route("/profile").get(
      _userauthmiddlewares.authorizeUser('*'), this.use(usercontroller.getProfile)
    );

    // Route: Update User Profile
    swaggerBuilder.addRoute('/api/v1/user/profile', 'put', 'Update a current profile', ['User'])
      .addRequestBody('#/components/schemas/UpdateUserPayload', 'Update User')
      .addResponse(200, 'Updated successfully', '#/components/schemas/UpdateUserProfileResponse');

    router.route("/profile").put(
      _userauthmiddlewares.authorizeUser('*'),
      this.use(usercontroller.updateProfile)
    );

    // Route: Delete User Profile
    swaggerBuilder.addRoute('/api/v1/user/profile', 'delete', 'Delete a current profile', ['User'])
      .addResponse(200, 'Deleted successfully', '#/components/schemas/DeleteUserProfileResponse');

    router.route("/profile").delete(
      _userauthmiddlewares.authorizeUser('*'), this.use(usercontroller.deleteProfile)
    );

    // Route: Update User
    swaggerBuilder.addRoute('/api/v1/user/{id}', 'put', 'Update a user by ID', ['User'])
      .addPathParam('id', 'string', 'user id', true)
      .addRequestBody('#/components/schemas/UpdateUserPayload', 'Update User')
      .addResponse(200, 'Updated successfully', '#/components/schemas/UpdateUserResponse');

    router.route("/:id").put(
      _userauthmiddlewares.authorizeUser('*'),
      this.use(usercontroller.update));

    // Route: Delete User by ID
    swaggerBuilder.addRoute('/api/v1/user/{id}', 'delete', 'Delete a user by ID', ['User'])
      .addPathParam('id', 'string', 'user id', true)
      .addResponse(200, 'Deleted successfully', '#/components/schemas/DeleteUserResponse');

    router.route("/:id").delete(
      _userauthmiddlewares.authorizeUser('*'),
      this.use(usercontroller.delete));

    // Route: Get User by ID
    swaggerBuilder.addRoute('/api/v1/user/{id}', 'get', 'Get one user by ID', ['User'])
      .addPathParam('id', 'string', 'user id', true)
      .addResponse(200, 'One User', '#/components/schemas/FindUserResponse');

    router.route("/:id").get(
      this.use(usercontroller.findOne));

    // Save Swagger routes to module spec folder

    swaggerBuilder.saveToModuleSpecFolder('user', 'crud.user')


    return router
  }
}