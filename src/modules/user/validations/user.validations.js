/**
 * @UserValidations 
 */

const Joi = require("@hapi/joi");
module.exports = class UserValidations {

  constructor() {

  }
  /**
   * UpdateValidation 
   */
  static UpdateValidation(data) {
    const validationSchema = {
      firstName: Joi.string().allow('').allow(null),
      lastName: Joi.string().allow('').allow(null),
      phoneNumber: Joi.string().allow('').allow(null),
      roles: Joi.array().allow('').allow(null),
    }


    const schema = Joi.object(validationSchema);

    return schema.validate(data);
  }

}