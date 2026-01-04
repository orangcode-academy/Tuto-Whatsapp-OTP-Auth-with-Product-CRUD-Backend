/**
 * @UserAuth 
 */
const CoreServices = require("../../../shared/services/core.services")
module.exports = class UserAuthMiddlewares {

  constructor() {
    this.UserAuthServices = new(require("../../user/services/auth.user.services"))();

    const service = new CoreServices()
    this.STATUS_CODES = service.STATUS_CODES
    this.ERROR_MESSAGES = service.ERROR_MESSAGES
    this.ERROR_CODES = service.ERROR_CODES
    this.SUCCESS_MESSAGES = service.SUCCESS_MESSAGES
    this.TIME_SETTINGS = service.TIME_SETTINGS
    this.asyncHandler = service.asyncHandler
  }
  /**
   * @requireLoginOrNot 
   */
  requireLoginOrNot(roles) {
    return this.asyncHandler(async (req, res, next) => {

      try {
        const id = req.actor ? req.actor._id : null

        const token = !id ? (req.headers["authorization"] ? req.headers["authorization"].replace("Bearer ", "") : null) : null;

        if (id || token) {
          const {
            error,
            data
          } = await this.UserAuthServices.authorizeUser({
            id,
            token,
            roles
          })

          if (data) {
            req.user = data
          }
        }

        return next();

      } catch (error) {
        next(error)

      }
    });
  }
  /**
   * @authorizeUser 
   * @type authorizeActor
   */
  authorizeUser(roles) {
    return this.asyncHandler(async (req, res, next) => {
      try {

        const id = req.actor ? req.actor._id : null

        const token = !id ? (req.headers["authorization"] ? req.headers["authorization"].replace("Bearer ", "") : null) : null;

        if (!id && !token)
          throw new UnauthorizedError(this.ERROR_MESSAGES.ACCESS_DENIED, this.ERROR_CODES.ACCESS_DENIED, this.STATUS_CODES.UNAUTHORIZED);

        const {
          error,
          data,
          message
        } = await this.UserAuthServices.authorizeUser({
          id,
          token,
          roles
        })

        if (data) {
          req.user = data
          return next()
        }

        throw new UnauthorizedError(message || this.ERROR_MESSAGES.ACCESS_DENIED, error || this.ERROR_CODES.ACCESS_DENIED, this.STATUS_CODES.UNAUTHORIZED);

      } catch (error) {
        next(error)

      }
    });
  }

}