/**
 * @ProductResources 
 */
module.exports = class ProductResources {

  constructor() {

  }
  /**
   * @collection
   */
  static async collection(model, filter = {}) {
    try {
      if (!model) return null
      const {} = filter

      const schema = {
        _id: model._id,
        user: model.user,
        name: model.name,
        description: model.description,
        price: model.price,
        images: model.images ? model.images.map(path => process.env.BASE_URL + path) : [],
      }

      return schema
    } catch (error) {

      throw error
    }
  }
  /**
   * @ref 
   */
  static async ref(model, filter = {}) {
    try {
      if (!model) return null

      const schema = {
        _id: model._id,
        name: model.name,
        description: model.description,
        price: model.price,
        images: model.images ? model.images.map(path => process.env.BASE_URL + path) : [],
      }

      return schema
    } catch (error) {
      throw error
    }
  }

}