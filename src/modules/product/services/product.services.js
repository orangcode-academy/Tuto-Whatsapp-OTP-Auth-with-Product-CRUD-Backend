/**
 * @ProductServices 
 */

const CoreServices = require("../../../shared/services/core.services")
module.exports = class ProductServices extends CoreServices {

  constructor() {
    super();
    this.Product = require("../../product/models/product.model");
    this.ProductResources = require("../../product/resources/product.resources");
  }
  /**
   * @instanceAlreadyExist
   */
  instanceAlreadyExist = async (payload, session = null) => {
    try {
      return await this.SessionManager.executeQueryHookWithSession(this.Product.findOne({
        // your condition
        name: payload.name,
      }), session)


    } catch (error) {
      throw error;

    }
  };
  /**
   * @findOrCreate
   */
  findOrCreate = async (payload, profile, session = null) => {
    try {
      const productExist = await this.instanceAlreadyExist(payload, session)

      let save
      if (productExist) {
        save = productExist
      } else {
        save = await this.create(payload, profile, session)
      }

      return save

    } catch (error) {
      throw error
    }
  };
  /**
   * @create
   */
  create = async (payload, profile, session = null) => {
    try {
      const options = session ? {
        session
      } : {}

      const schema = {}
      if (this.HelperMethods.issetData(payload.name)) {
        schema.name = this.HelperMethods.getValidTrimData(payload.name);
      }
      if (this.HelperMethods.issetData(payload.description)) {
        schema.description = this.HelperMethods.getValidTrimData(payload.description);
      }
      if (this.HelperMethods.issetData(payload.price)) {

        schema.price = this.HelperMethods.getValidTrimData(JSON.parse(payload.price));


      }
      if (this.HelperMethods.issetData(payload.images)) {

        schema.images = this.HelperMethods.getValidTrimData(payload.images);

      }

      schema.user = profile._id;

      const product = new this.Product(schema);
      const save = await product.save(options);

      return save


    } catch (error) {
      throw error;
    }
  };
  /**
   * @update
   */
  update = async (query, payload, profile, session = null) => {
    try {
      const options = session ? {
        session
      } : {
        new: true
      };
      const oldPaths = [];

      const product = await this.SessionManager.executeQueryHookWithSession(this.Product.findOne(query), session);

      if (!product) throw new this.NotFoundError(this.ERROR_MESSAGES.CAN_NOT_FIND('this product'))

      const schema = {}
      if (this.HelperMethods.issetData(payload.name)) {
        schema.name = this.HelperMethods.getValidTrimData(payload.name);
      }
      if (this.HelperMethods.issetData(payload.description)) {
        schema.description = this.HelperMethods.getValidTrimData(payload.description);
      }
      if (this.HelperMethods.issetData(payload.price)) {

        schema.price = this.HelperMethods.getValidTrimData(JSON.parse(payload.price));


      }
      if (this.HelperMethods.issetData(payload.images)) {

        schema.images = this.HelperMethods.getValidTrimData(payload.images);
        if (Array.isArray(product.images) && product.images.lenght > 0) {
          oldPaths.push(...product.images);
        }

      }

      schema.user = profile._id;

      const data = await this.Product.findOneAndUpdate({
          _id: product._id
        },
        schema, options
      );



      this.HelperMethods.deletePaths(oldPaths)


      return data


    } catch (error) {
      throw error;
    }
  };
  /**
   * @delete
   */
  delete = async (query, profile, session = null) => {
    try {
      const oldPaths = [];

      const product = await this.SessionManager.executeQueryHookWithSession(this.Product.findOne(query), session);
      if (!product) throw new this.NotFoundError(this.ERROR_MESSAGES.CAN_NOT_FIND('this product'))
      if (Array.isArray(product.images) && product.images.lenght > 0) {
        oldPaths.push(...product.images);
      }

      await product.softDelete(profile._id, session);
      this.HelperMethods.deletePaths(oldPaths)

      return product

    } catch (error) {
      throw error;

    }
  };
  /**
   * @findById
   */
  findById = async (id, session = null) => {
    try {
      const product = await this.SessionManager.executeQueryHookWithSession(this.Product.findOne({
        _id: id
      }), session)

      if (!product) throw new this.NotFoundError(this.ERROR_MESSAGES.CAN_NOT_FIND('this product'))

      return await this.ProductResources.ref(product)


    } catch (error) {
      throw error;
    }
  };
  /**
   * @getList
   */
  getList = async (querySchema, match = {
    matchUser: {}
  }, session = null) => {
    try {
      const {
        matchUser,
      } = match
      const data = []
      const productFindData = await this.SessionManager.executeQueryHookWithSession(this.Product.find(querySchema).populate({
        path: "user",
        match: matchUser
      }), session)

      for (const item of productFindData) {
        if (item
          //&&item.user
        ) {
          data.push(await this.ProductResources.collection(item))
        }
      }

      return data

    } catch (error) {
      throw error;
    }
  };
  /**
   * @findOne
   */
  findOne = async (querySchema, session = null) => {
    try {
      let data = null

      const productFindOneData = await this.SessionManager.executeQueryHookWithSession(this.Product.findOne(querySchema).populate({
        path: "user",
      }), session)

      if (productFindOneData) {
        data = await this.ProductResources.collection(productFindOneData)
      }

      return data


    } catch (error) {
      throw error;

    }
  };
  /**
   * @getPaginatedList
   */
  getPaginatedList = async (inputPipeline, options) => {
    try {
      const {
        perPage,
        page,
        route,
        query,
        countDocumentSchema
      } = options

      const servicePipeline = [{
          $lookup: {
            from: "users",
            localField: "user",
            foreignField: "_id",
            as: "user"
          }
        },

        {
          $addFields: {
            user: {
              $ifNull: [{
                $arrayElemAt: ['$user', 0]
              }, null]
            }
          }
        },
        {
          $unwind: {
            path: '$user',
            preserveNullAndEmptyArrays: true
          }
        },

      ];
      const paginationResponse = await this.getPaginateAggregateDataService({
        Model: this.Product,
        perPage: perPage,
        page: page,
        query: query,
        route: route,
        pipeline: servicePipeline.concat(inputPipeline),
        countDocumentSchema: countDocumentSchema

      })

      const response = paginationResponse.data

      const data = await Promise.all(
        response.map(item => this.ProductResources.collection(item))
      );


      return {
        "page": Number(page),
        "totalPages": paginationResponse.totalPages,
        "totalItems": paginationResponse.totalItems,
        "perPage": perPage,
        "nextLink": paginationResponse.nextLink,
        "prevLink": paginationResponse.prevLink,
        "data": data
      }


    } catch (error) {
      throw error;

    }
  };

}