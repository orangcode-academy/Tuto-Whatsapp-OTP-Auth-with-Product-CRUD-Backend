/**
 * @UserAuth 
 */


const ParentRoute = require("../../../routes/route.parent")
const SwaggerRouteBuilder = require("../../../shared/lib/swagger/SwaggerRouteBuilder")
module.exports = class UserAuthRoutes extends ParentRoute {

  constructor() {
    super()


    // Controller initialization 
    const userauthcontroller = new(require("../../user/controllers/auth.user.controller"))();

    // Initialize the express router
    const router = this.express.Router();


    /**
     * @swagger
     * tags:
     *   name: User
     *   description: User auth routes
     */
    const swaggerBuilder = new SwaggerRouteBuilder('User');


    // Route: Request OTP
    swaggerBuilder.addRoute('/api/v1/user/auth/otp/request', 'post', 'Request OTP', ['UserAuth'])
      .addRequestBody('#/components/schemas/RequestOTPUserPayload', 'Request OTP')
      .addResponse(201, 'Request sent successfully', '#/components/schemas/RequestOTPUserResponse')
      .addResponse(400, 'Bad request');

    router.route("/otp/request").post(this.use(userauthcontroller.requestOTP));

    // Route: Verify OTP
    swaggerBuilder.addRoute('/api/v1/user/auth/otp/verify', 'post', 'Verify OTP', ['UserAuth'])
      .addRequestBody('#/components/schemas/VerifyOTPUserPayload', 'Verify OTP')
      .addResponse(201, 'Otp verify successfully', '#/components/schemas/VerifyOTPUserResponse')
      .addResponse(400, 'Bad request');

    router.route("/otp/verify").post(this.use(userauthcontroller.verifyOTP));

    // Route: Refresh User Token
    swaggerBuilder.addRoute('/api/v1/user/auth/refresh-token', 'post', 'Refresh user token', ['UserAuth'])
      .addRequestBody('#/components/schemas/RefreshUserTokenPayload', 'Refresh User Token')
      .addResponse(201, 'Token refreshed successfully', '#/components/schemas/RefreshUserTokenResponse')
      .addResponse(400, 'Bad request');

    router.route("/refresh-token").post(this.use(userauthcontroller.refreshToken));

    // Route: Signout User 
    swaggerBuilder.addRoute('/api/v1/user/auth/signout', 'post', 'Signout user', ['UserAuth'])
      .addResponse(201, 'Signout successfully', '#/components/schemas/SignoutUserResponse')
      .addResponse(400, 'Bad request');

    router.route("/signout").post(this.auth.authenticate(), this.use(userauthcontroller.signout));



    // Save Swagger routes to module spec folder
    swaggerBuilder.saveToModuleSpecFolder('user', 'auth.user')

    return router
  }
}