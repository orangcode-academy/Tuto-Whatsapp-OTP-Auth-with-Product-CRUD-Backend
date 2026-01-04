/**
 * @UserAuthValidation 
 */

const Joi = require("@hapi/joi");
const AuthEnum = require("../../auth/enums/auth.enum");
module.exports = class UserAuthValidations {

  constructor() {

  }
  /**
   * RequestOTP 
   */
  static RequestOTP(data) {
    const validationSchema = {
      phoneNumber: Joi.string().required(),
      channel: Joi.string().required().valid(AuthEnum.MESSAGE_CHANNELS.WHATSAPP, AuthEnum.MESSAGE_CHANNELS.SMS),
    }
    const schema = Joi.object(validationSchema);

    return schema.validate(data);
  }
  /**
   * VerifyOTP 
   */
  static VerifyOTP(data) {
    const validationSchema = {
      phoneNumber: Joi.string().required(),
      otpCode: Joi.string().required(),
      channel: Joi.string().required().valid(AuthEnum.MESSAGE_CHANNELS.WHATSAPP, AuthEnum.MESSAGE_CHANNELS.SMS),

    }
    const schema = Joi.object(validationSchema);

    return schema.validate(data);
  }
  /**
   * RefreshToken 
   */
  static RefreshToken(data) {
    const validationSchema = {
      refreshToken: Joi.string().required(),
    }

    const schema = Joi.object(validationSchema);

    return schema.validate(data);
  }

}