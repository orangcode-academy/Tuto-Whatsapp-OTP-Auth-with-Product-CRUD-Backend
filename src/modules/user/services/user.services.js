/**
 * @UserServices 
 */

const CoreServices = require("../../../shared/services/core.services")
module.exports = class UserServices extends CoreServices {

  constructor() {
    super();
    this.User = require("../../user/models/user.model");

    this.AuthIdentityEnum = require("../../auth/enums/identity.auth.enum");
    this.AuthServices = new(require("../../auth/services/auth.services"))();
  }
  /**
   * @instanceAlreadyExist
   */
  instanceAlreadyExist = async (payload, session = null) => {
    try {
      return await this.SessionManager.executeQueryHookWithSession(this.User.findOne({
          phoneNumber: payload.phoneNumber,
        })
        .populate({
          path: "identity"
        })
        .includeDeleted(), session)


    } catch (error) {
      throw error;
    }
  };
  /**
   * @findOrCreate
   */
  findOrCreate = async (payload, session = null) => {
    try {
      const userExist = await this.instanceAlreadyExist(payload, session)

      let save
      if (userExist) {
        save = userExist
      } else {
        save = await this.create(payload, session)
      }
      return save

    } catch (error) {
      throw error;
    }
  };
  /**
   * @create
   */
  create = async (payload, session = null) => {
    return this.SessionManager.executeCallbackInTransaction(async (session) => {
      try {
        const options = session ? {
          session
        } : {}

        const identity = await this.AuthServices.createIdentity({
          firstName: payload.firstName,
          lastName: payload.lastName,
          password: payload.password,
          actorType: "user",
          identifier: payload.phoneNumber,
          identifierType: this.AuthIdentityEnum.IDENTIFIER_TYPES.PHONE.KEY,
          shouldSkipVerificationCode: payload.shouldSkipVerificationCode || false,
        }, session)


        const schema = {}
        if (this.HelperMethods.issetData(payload.firstName)) {
          schema.firstName = this.HelperMethods.getValidTrimData(payload.firstName);
        }
        if (this.HelperMethods.issetData(payload.lastName)) {
          schema.lastName = this.HelperMethods.getValidTrimData(payload.lastName);
        }
        if (this.HelperMethods.issetData(payload.phoneNumber)) {
          const phoneNumberExistForUser = await this.SessionManager.executeQueryHookWithSession(this.User.findOne({
            phoneNumber: payload.phoneNumber
          }), session)
          if (phoneNumberExistForUser) throw new this.ApiError("this phoneNumber already exists")

          schema.phoneNumber = this.HelperMethods.getValidTrimData(payload.phoneNumber);
        }
        if (this.HelperMethods.issetData(payload.roles)) {

          schema.roles = this.HelperMethods.getValidTrimData(payload.roles);


        }


        schema.identity = identity._id
        schema.isActive = identity.isActive
        const user = new this.User(schema);
        const save = await user.save(options);


        return save
      } catch (error) {
        throw error;
      }
    }, session)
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

      const user = await this.User.findOne(query);

      if (!user) throw new this.NotFoundError(this.ERROR_MESSAGES.CAN_NOT_FIND('this user'))

      const schema = {}
      if (this.HelperMethods.issetData(payload.firstName)) {
        schema.firstName = this.HelperMethods.getValidTrimData(payload.firstName);
      }
      if (this.HelperMethods.issetData(payload.lastName)) {
        schema.lastName = this.HelperMethods.getValidTrimData(payload.lastName);
      }
      if (this.HelperMethods.issetData(payload.phoneNumber)) {
        const phoneNumberExistForUser = await this.SessionManager.executeQueryHookWithSession(this.User.findOne({
          _id: {
            $ne: user._id
          },
          phoneNumber: payload.phoneNumber
        }), session)
        if (phoneNumberExistForUser) throw new this.ApiError("this phoneNumber already exists")

        schema.phoneNumber = this.HelperMethods.getValidTrimData(payload.phoneNumber);
      }
      if (this.HelperMethods.issetData(payload.roles)) {

        schema.roles = this.HelperMethods.getValidTrimData(payload.roles);


      }


      const data = await this.User.findOneAndUpdate({
          _id: user._id
        },
        schema, options
      );



      return data

    } catch (error) {
      throw error;
    }
  };
  /**
   * @updateProfile
   */
  updateProfile = async (payload, profile, session = null) => {
    try {
      const options = session ? {
        session
      } : {
        new: true
      };

      const user = await this.User.findOne({
        _id: profile._id
      });

      if (!user) throw new this.NotFoundError(this.ERROR_MESSAGES.CAN_NOT_FIND('this user'))

      const schema = {}
      if (this.HelperMethods.issetData(payload.firstName)) {
        schema.firstName = this.HelperMethods.getValidTrimData(payload.firstName);
      }
      if (this.HelperMethods.issetData(payload.lastName)) {
        schema.lastName = this.HelperMethods.getValidTrimData(payload.lastName);
      }
      if (this.HelperMethods.issetData(payload.phoneNumber)) {
        const phoneNumberExistForUser = await this.SessionManager.executeQueryHookWithSession(this.User.findOne({
          _id: {
            $ne: user._id
          },
          phoneNumber: payload.phoneNumber
        }), session)
        if (phoneNumberExistForUser) throw new this.ApiError("this phoneNumber already exists")

        schema.phoneNumber = this.HelperMethods.getValidTrimData(payload.phoneNumber);
      }
      if (this.HelperMethods.issetData(payload.roles)) {

        schema.roles = this.HelperMethods.getValidTrimData(payload.roles);


      }


      const data = await this.User.findOneAndUpdate({
          _id: user._id
        },
        schema, options
      );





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

      const user = await this.User.findOne(query);

      if (!user) throw new this.NotFoundError(this.ERROR_MESSAGES.CAN_NOT_FIND('this user'))

      await user.softDelete(profile._id, session);

      return user

    } catch (error) {
      throw error;
    }
  };
  /**
   * @deleteProfile
   */
  deleteProfile = async (profile, session = null) => {
    try {

      const user = await this.User.findOne({
        _id: profile._id
      });
      if (!user) throw new this.NotFoundError(this.ERROR_MESSAGES.CAN_NOT_FIND('this user'))

      await user.softDelete(profile._id, session);

      return user

    } catch (error) {
      throw error
    }
  };
  /**
   * @findById
   */
  findById = async (id, session = null) => {
    try {
      const user = await this.SessionManager.executeQueryHookWithSession(this.User.findOne({
        _id: id
      }), session)

      if (!user) throw new this.NotFoundError(this.ERROR_MESSAGES.CAN_NOT_FIND('this user'))

      return user


    } catch (error) {
      throw error;
    }
  };
  /**
   * @getList
   */
  getList = async (querySchema, match = {
    matchIdentity: {}
  }, session = null) => {
    try {
      const {
        matchIdentity,
      } = match
      const data = []
      const userFindData = await this.SessionManager.executeQueryHookWithSession(this.User.find(querySchema).populate({
        path: "identity",
        match: matchIdentity
      }), session)


      for (const item of userFindData) {
        if (item
          //&&item.identity
        ) {
          data.push(item)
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
      const userFindOneData = await this.SessionManager.executeQueryHookWithSession(this.User.findOne(querySchema).populate({
        path: "identity",
      }), session)

      if (userFindOneData) {
        data = userFindOneData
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
            from: "authidentities",
            localField: "identity",
            foreignField: "_id",
            as: "identity"
          }
        },

        {
          $addFields: {
            identity: {
              $ifNull: [{
                $arrayElemAt: ['$identity', 0]
              }, null]
            }
          }
        },
        {
          $unwind: {
            path: '$identity',
            preserveNullAndEmptyArrays: true
          }
        },

      ];
      const paginationResponse = await this.getPaginateAggregateDataService({
        Model: this.User,
        perPage: perPage,
        page: page,
        query: query,
        route: route,
        pipeline: servicePipeline.concat(inputPipeline),
        countDocumentSchema: countDocumentSchema
      })

      const response = paginationResponse.data

      const data = response.map(item => item)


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