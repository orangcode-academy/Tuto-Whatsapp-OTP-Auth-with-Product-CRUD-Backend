/**
 * @User 
 */

const CoreServices = require("../../../shared/services/core.services")
module.exports = class UserController extends CoreServices {

  constructor() {
    super()
    this.UserServices = new(require("../../user/services/user.services"))();
    this.UserValidations = require("../../user/validations/user.validations");
    this.UserResource = require("../resources/user.resources");
  }
  /**
   * User Update
   * ******************
   * @name update
   * @route  PUT /user/:id
   * @type 
   * @description 
   * ******************
   * 
   */
  update = async (req, res) => {
    // Validate data
    const {
      error
    } = this.UserValidations.UpdateValidation(req.body);
    if (error) throw new this.ValidationError(error.details[0].message);
    const query = {
      _id: req.params.id,
    }
    const profile = req.user;


    const payload = {
      ...req.body
    }

    const user = await this.UserServices.update(query, payload, profile);


    res.json({
      data: user,
      message: this.SUCCESS_MESSAGES.UPDATED_SUCCESSFULLY("user"),
      success: true,
    })
  };
  /**
   * User Delete
   * ******************
   * @route  DELETE /user/:id
   * @type 
   * @description 
   * ******************
   * 
   */
  delete = async (req, res) => {
    const query = {
      _id: req.params.id,
    }
    const profile = req.user;

    const data = await this.UserServices.delete(query, profile)

    res.json({
      data: data,
      success: true,
      message: this.SUCCESS_MESSAGES.DELETED_SUCCESSFULLY('User')
    })
  };
  /**
   * User GetList
   * ******************
   * @name findAll
   * @route  GET /user
   * @type 
   * @description 
   * ******************
   * 
   */
  findAll = async (req, res) => {
    const query = req.query

    const options = {
      perPage: process.env.PAGINATION_TOTAL_PER_PAGE || 10,
      page: 1,
      route: "/user",
      query: query,
      withOutDeletedRestriction: query.withOutDeletedRestriction,
      onlyDeletedData: query.onlyDeletedData,
    }

    if (query.page) {
      options.page = query.page
    }
    if (query.perPage) {
      options.perPage = query.perPage
    }

    let countDocumentSchema = {}

    const querySchema = []
    if (query.firstName) {
      querySchema.push({
        firstName: {
          $regex: ".*" + query.firstName + ".*",
          $options: "i",
        }
      })

    }
    if (query.lastName) {
      querySchema.push({
        lastName: {
          $regex: ".*" + query.lastName + ".*",
          $options: "i",
        }
      })

    }
    if (query.phoneNumber) {
      querySchema.push({
        phoneNumber: {
          $regex: ".*" + query.phoneNumber + ".*",
          $options: "i",
        }
      })

    }
    if (query.identity) {
      querySchema.push({
        ["identity._id"]: this.HelperMethods.generateObjectId(query.identity)
      })
    }
    if (query.isActive == 'true') {
      querySchema.push({
        isActive: true
      })
    }
    if (query.isActive == 'false') {
      querySchema.push({
        isActive: false
      })
    }
    if (query.isBlocked == 'true') {
      querySchema.push({
        isBlocked: true
      })
    }
    if (query.isBlocked == 'false') {
      querySchema.push({
        isBlocked: false
      })
    }


    options.countDocumentSchema = this.convertArrayToObjectQuerySchema(querySchema, countDocumentSchema, {
      ignoredSubPrivateData: true
    })

    const pipeline = []
    if (querySchema.length > 0) {
      pipeline.push({
        $match: {
          $or: [{
            $and: querySchema
          }]
        }
      })
    }


    const output = await this.UserServices.getPaginatedList(pipeline, options)

    res.json({
      page: output.page,
      totalPages: output.totalPages,
      totalItems: output.totalItems,
      perPage: output.perPage,
      data: output.data,
      nextLink: output.nextLink,
      prevLink: output.prevLink,
      success: true,
    })
  };
  /**
   * User FindOne
   * ******************
   * @name findOne
   * @route  GET /user/:id
   * @type 
   * @description 
   * ******************
   * 
   */
  findOne = async (req, res) => {
    const querySchema = {
      _id: req.params.id,
    }

    const data = await this.UserServices.findOne(querySchema)
    if (!data) throw new this.NotFoundError(this.ERROR_MESSAGES.CAN_NOT_FIND('this user'), this.ERROR_CODES.CAN_NOT_FIND, this.STATUS_CODES.NOT_FOUND)
    res.json({
      data: data,
      success: true,
      message: this.SUCCESS_MESSAGES.RETRIEVED_SUCCESSFULLY('User')
    })
  };
  /**
   * User GetProfile
   * ******************
   * @name getProfile
   * @route  GET /user/profile
   * @type 
   * @description 
   * ******************
   * 
   */
  getProfile = async (req, res) => {
    let data = await this.UserResource.collection(req.user)

    res.json({
      success: true,
      data: data
    })
  };
  /**
   * User UpdateProfile
   * ******************
   * @name updateProfile
   * @route  PUT /user/profile
   * @type 
   * @description 
   * ******************
   * 
   */
  updateProfile = async (req, res) => {
    const profile = req.user;

    // Validate data
    const {
      error
    } = this.UserValidations.UpdateValidation(req.body);
    if (error) throw new this.ValidationError(error.details[0].message);

    const payload = {
      ...req.body
    }

    const user = await this.UserServices.updateProfile(payload, profile);


    res.json({
      data: user,
      message: this.SUCCESS_MESSAGES.UPDATED_SUCCESSFULLY("user"),
      success: true,
    })
  };
  /**
   * User DeleteProfile
   * ******************
   * @route  DELETE /user/profile
   * @type 
   * @description 
   * ******************
   * 
   */
  deleteProfile = async (req, res) => {
    const profile = req.user;

    const data = await this.UserServices.deleteProfile(profile)

    res.json({
      data: data,
      success: true,
      message: this.SUCCESS_MESSAGES.DELETED_SUCCESSFULLY('User')
    })
  };

}