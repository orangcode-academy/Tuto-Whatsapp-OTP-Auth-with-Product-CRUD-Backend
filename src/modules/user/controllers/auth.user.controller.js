/**
 * @UserAuth 
 */

const CoreServices = require("../../../shared/services/core.services")
module.exports = class UserAuthController extends CoreServices {

  constructor() {
    super()
    this.UserAuthServices = new(require("../../user/services/auth.user.services"))();
    this.UserAuthValidations = require("../../user/validations/auth.user.validations");
  }
  /**
   * User RequestOTP
   * ******************
   * @name requestOTP
   * @method post
   * @route  POST /user/auth/otp/request
   * @auth   Actor
   * @type requestOTP
   * @files []
   * ******************
   * 
   */
  requestOTP = async (req, res) => {
    const {
      error
    } = this.UserAuthValidations.RequestOTP(req.body);

    if (error) throw new this.ValidationError(error.details[0].message);
    const response = await this.UserAuthServices.requestOTP(req.body)

    res.json({
      success: true,
      ...response
    })
  };
  /**
   * User VerifyOTP
   * ******************
   * @name verifyOTP
   * @method post
   * @route  POST /user/auth/otp/verify
   * @auth   Actor
   * @type verifyOTP
   * @files []
   * ******************
   * 
   */
  verifyOTP = async (req, res) => {
    const {
      error
    } = this.UserAuthValidations.VerifyOTP(req.body);

    if (error) throw new this.ValidationError(error.details[0].message);
    const response = await this.UserAuthServices.verifyOTP(req.body, req.requestInfo)

    res.json({
      success: true,
      ...response
    })
  };
  /**
   * User RefreshToken
   * ******************
   * @name refreshToken
   * @method post
   * @route  POST /user/auth/refresh-token
   * @auth   none
   * @type refreshToken
   * @files []
   * ******************
   * 
   */
  refreshToken = async (req, res) => {
    const {
      error
    } = this.UserAuthValidations.RefreshToken(req.body);

    if (error) throw new this.ValidationError(error.details[0].message);


    const response = await this.UserAuthServices.refreshToken(req.body.refreshToken, req.requestInfo)


    res.json({
      success: true,
      refreshToken: req.body.refreshToken,
      ...response
    })
  };
  /**
   * User Signout
   * ******************
   * @name signout
   * @method post
   * @route  POST /user/auth/signout
   * @auth   Actor
   * @type signout
   * @files []
   * ******************
   * 
   */
  signout = async (req, res) => {
    const response = await this.UserAuthServices.signout(req.accessToken)

    res.json({
      success: true,
      ...response
    })
  };

}