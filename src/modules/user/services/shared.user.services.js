module.exports = class SharedUserServices {

  constructor() {

  }
  /**
   * @createUser
   */
  createUser = async (payload, session = null) => {
    const UserServices = new(require("./user.services"))();
    return await UserServices.create(payload, session);
  };
  /**
   * @updateUser
   */
  updateUser = async (query, payload, profile, session = null) => {
    const UserServices = new(require("./user.services"))();
    return await UserServices.update(query, payload, profile, session);
  };
  /**
   * @deleteUser
   */
  deleteUser = async (query, profile, session = null) => {
    const UserServices = new(require("./user.services"))();
    return await UserServices.delete(query, profile, session);
  };
  /**
   * @findUserById
   */
  findUserById = async (id, session = null) => {
    const UserServices = new(require("./user.services"))();
    return await UserServices.findById(id, session);
  };
  /**
   * @getUserList
   */
  getUserList = async (querySchema, match = {
    matchIdentity: {}
  }, session = null) => {
    const UserServices = new(require("./user.services"))();
    return await UserServices.getList(querySchema, match, session);
  };

}