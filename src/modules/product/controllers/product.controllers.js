/**
 * @ProductController 
 */

const CoreServices = require("../../../shared/services/core.services")
module.exports = class ProductController extends CoreServices {

  constructor() {
    super()

    this.ProductServices = new(require("../../product/services/product.services"))();
    this.ProductValidations = require("../../product/validations/product.validations");
  }
  /**
   * Product Create
   * ******************
   * @name create
   * @route  POST /product
   * @type 
   * @description 
   * ******************
   * 
   */
  create = async (req, res) => {
    // Validate data
    const {
      error
    } = this.ProductValidations.CreateValidation(req.body);
    if (error) throw new this.ValidationError(error.details[0].message);

    const profile = req.user;


    const payload = {
      ...req.body
    }

    if (req.files) {
      const imagesFields = req.files ? req.files : []
      const imagesPaths = []
      for (const field of imagesFields) {
        imagesPaths.push(field.path);
      }

      payload.images = imagesPaths;
    }



    const save = await this.ProductServices.create(payload, profile);

    res.json({
      data: save,
      success: true,
      message: this.SUCCESS_MESSAGES.CREATED_SUCCESSFULLY('Product')
    })
  };
  /**
   * Product Update
   * ******************
   * @name update
   * @route  PUT /product/:id
   * @type 
   * @description 
   * ******************
   * 
   */
  update = async (req, res) => {
    // Validate data
    const {
      error
    } = this.ProductValidations.UpdateValidation(req.body);
    if (error) throw new this.ValidationError(error.details[0].message);

    const profile = req.user;

    const query = {
      _id: req.params.id,
    }


    const payload = {
      ...req.body
    }

    if (req.files) {
      const imagesFields = req.files ? req.files : []
      const imagesPaths = []
      for (const field of imagesFields) {
        imagesPaths.push(field.path);
      }

      payload.images = imagesPaths;
    }



    const product = await this.ProductServices.update(query, payload, profile);

    res.json({
      data: product,
      success: true,
      message: this.SUCCESS_MESSAGES.UPDATED_SUCCESSFULLY('Product')
    })
  };
  /**
   * Product Delete
   * ******************
   * @route  DELETE /product/:id
   * @type 
   * @description 
   * ******************
   * 
   */
  delete = async (req, res) => {
    const profile = req.user;

    const query = {
      _id: req.params.id,
    }

    const data = await this.ProductServices.delete(query, profile)

    res.json({
      data: data,
      success: true,
      message: this.SUCCESS_MESSAGES.DELETED_SUCCESSFULLY('Product')
    })
  };
  /**
   * Product findAll
   * ******************
   * @name findAll
   * @route  GET /product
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
      route: "/product",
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
    if (query.user) {
      querySchema.push({
        ["user._id"]: this.HelperMethods.generateObjectId(query.user)
      })
    }
    if (query.name) {
      querySchema.push({
        name: {
          $regex: ".*" + query.name + ".*",
          $options: "i",
        }
      })

    }
    if (query.description) {
      querySchema.push({
        description: {
          $regex: ".*" + query.description + ".*",
          $options: "i",
        }
      })

    }
    if (query.price) {
      querySchema.push({
        price: Number(query.price)
      })
    }
    if (query.priceLessThanOrEqualTo) {
      querySchema.push({
        price: {
          $lte: Number(query.priceLessThanOrEqualTo)
        }
      })

    } else if (query.priceLessThan) {
      querySchema.push({
        price: {
          $lt: Number(query.priceLessThan)
        }
      })
    }
    if (query.priceGreaterThanOrEqualTo) {
      querySchema.push({
        price: {
          $gte: Number(query.priceGreaterThanOrEqualTo)
        }
      })
    } else if (query.priceGreaterThan) {
      querySchema.push({
        price: {
          $gt: Number(query.priceGreaterThan)
        }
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


    const output = await this.ProductServices.getPaginatedList(pipeline, options)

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
   * Product FindOne
   * ******************
   * @name findOne
   * @route  GET /product/:id
   * @type 
   * @description 
   * ******************
   * 
   */
  findOne = async (req, res) => {
    const querySchema = {
      _id: req.params.id,
    }

    const data = await this.ProductServices.findOne(querySchema)
    if (!data) throw new this.NotFoundError(this.ERROR_MESSAGES.CAN_NOT_FIND('this product'), this.ERROR_CODES.CAN_NOT_FIND, this.STATUS_CODES.NOT_FOUND)
    res.json({
      data: data,
      success: true,
      message: this.SUCCESS_MESSAGES.RETRIEVED_SUCCESSFULLY('Product')
    })
  };

}