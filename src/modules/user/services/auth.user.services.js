/**
 * @UserAuthServices 
 */

const CoreServices = require("../../../shared/services/core.services")
const AuthEnum = require("../../auth/enums/auth.enum");
module.exports = class UserAuthServices extends CoreServices {

  constructor() {
    super();
    this.User = require('../models/user.model')
    this.IdentifierAuthEnum = require("../../auth/enums/identity.auth.enum");
    this.AuthServices = new(require("../../auth/services/auth.services"))();
    this.UserServices = new(require("./user.services"))();
  }
  /**
   * @requestOTP
   */
  requestOTP = async (payload) => {
    try {

      const response = await this.AuthServices.requestOTP({
        identifier: payload.phoneNumber,
        channel: payload.channel || AuthEnum.MESSAGE_CHANNELS.WHATSAPP,
        actorType: 'user'
      })


      if (response.identity) {
        // ensure user is created 
        const payload = {
          phoneNumber: response.identity.identifier,
          identifierType: response.identity.identifierType,
        }

        await this.UserServices.findOrCreate(payload)

        delete response.identity
      }

      return response
    } catch (error) {
      throw error;
    }
  };
  /**
   * @verifyOTP
   */
  verifyOTP = async (payload, requestInfo) => {
    try {

      const user = await this.User.findOne({
        phoneNumber: payload.phoneNumber
      });

      if (!user) throw new this.NotFoundError(this.ERROR_MESSAGES.CAN_NOT_FIND('this account'));

      if (user.isBlocked) throw new this.ApiError(this.ERROR_MESSAGES.ACCOUNT_BLOCKED);


      const response = await this.AuthServices.signin({
        identity: user.identity,
        otpCode: payload.otpCode,
        channel: payload.channel || AuthEnum.MESSAGE_CHANNELS.WHATSAPP,
        actorType: 'user'
      }, requestInfo)

      if (!user.isActive) {
        await user.updateOne({
          isActive: true
        })
      }
      return response
    } catch (error) {
      throw error;
    }
  };
  /**
   * @refreshToken
   */
  refreshToken = async (token, requestInfo) => {
    try {
      return await this.AuthServices.refreshTokens(token, requestInfo)
    } catch (error) {
      throw error;
    }
  };
  /**
   * @signout
   */
  signout = async (accessToken) => {
    try {
      return await this.AuthServices.signout(accessToken)
    } catch (error) {
      throw error;
    }
  };
  /**
   * @validateRole 
   */
  validateRole(roles, model, key = "roles") {
    if (roles.length == 0) roles = ['*']
    for (let i = 0; i < roles.length; i++) {
      if (roles[i] == "*") {
        return model;
      } else if (model[key].includes(roles[i])) {
        return model;
      }
    }
    return false
  }
  /**
   * @authorizeUser
   */
  async authorizeUser(options) {
    try {
      /**
       * @ActorInstance
       */
      let {
        id,
        token,
        roles
      } = options

      if (!id) {
        const authenticateResponse = await this.AuthServices.authenticate(token)
        if (authenticateResponse.success == false) {
          return {
            success: false,
            message: authenticateResponse.message,
            error: authenticateResponse.error
          }
        }
        id = authenticateResponse.data.id
      }

      const user = await this.User.findOne({
        identity: id
      });
      if (!user)
        return {
          success: false,
          message: this.ERROR_MESSAGES.CAN_NOT_FIND('this user'),
          error: this.ERROR_CODES.CAN_NOT_FIND
        }

      /**
       * @ValidateRole
       */


      if (!this.validateRole(roles, user)) {
        return {
          success: false,
          message: this.ERROR_MESSAGES.INVALID_ROLE,
          error: this.ERROR_CODES.INVALID_ROLE
        }
      }

      /**
       * @Action
       */

      if (user) {
        if (user.isBlocked) {
          return {
            success: false,
            message: this.ERROR_MESSAGES.ACCOUNT_BLOCKED,
            error: this.ERROR_CODES.ACCOUNT_BLOCKED
          }

        }

        if (!user.isActive) {
          return {
            success: false,
            message: this.ERROR_MESSAGES.ACCOUNT_DISABLED,
            error: this.ERROR_CODES.ACCOUNT_DISABLED
          }

        }
      }

      return {
        success: true,
        data: user,
      }


    } catch (error) {
      throw error;
    }
  }

}