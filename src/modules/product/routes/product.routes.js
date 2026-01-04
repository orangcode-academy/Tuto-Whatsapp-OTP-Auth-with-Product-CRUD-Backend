/**
 * @ProductRoutes 
 */


const ParentRoute = require("../../../routes/route.parent")

const SwaggerRouteBuilder = require("../../../shared/lib/swagger/SwaggerRouteBuilder")
module.exports = class ProductRoutes extends ParentRoute {

    constructor() {
        super()


        // Controller initialization 
        const productcontroller = new(require("../../product/controllers/product.controllers"))();

        // UserAuthMiddlewares Middleware initialization 
        const userauthmiddlewares = new(require("../../user/middlewares/auth.user.middlewares"))();

        // Initialize the express router
        const router = this.express.Router();

        /**
         * @swagger
         * tags:
         *   name: Product
         *   description: Product management 
         */
        const swaggerBuilder = new SwaggerRouteBuilder('Product');

        // Route: Create Product
        swaggerBuilder.addRoute('/api/v1/product', 'post', 'Create a new product', ['Product'])
            .addFormField('name', 'string', 'the name of product', false)
            .addFormField('description', 'string', 'the description of product', false)
            .addFormField('price', 'string', 'the price of product', false)
            .addFileUpload('images', 'imagesto upload', true)
            .addResponse(201, 'Created successfully', '#/components/schemas/CreateProductResponse')
            .addResponse(400, 'Bad request');

        router.route("/").post(
            userauthmiddlewares.authorizeUser('*'),
            this.upload.defaultUpload(process.env.DEFAULT_UPLOAD || './public/uploads/default/' + 'images', "-images-").array("images"),
            this.use(productcontroller.create));

        // Route: Get List of Product
        swaggerBuilder.addRoute('/api/v1/product', 'get', 'Get list of product', ['Product'])
            .addQueryParam('perPage', 'string', 'the perPage of product', false)
            .addQueryParam('page', 'string', 'the page of product', false)
            .addQueryParam('user', 'string', 'the user of product', false)
            .addQueryParam('name', 'string', 'the name of product', false)
            .addQueryParam('description', 'string', 'the description of product', false)
            .addQueryParam('price', 'number', 'the price of product', false)
            .addQueryParam('priceLessThan', 'number', 'the priceLessThan of product', false)
            .addQueryParam('priceLessThanOrEqualTo', 'number', 'the priceLessThanOrEqualTo of product', false)
            .addQueryParam('priceGreaterThanOrEqualTo', 'number', 'the priceGreaterThanOrEqualTo of product', false)
            .addQueryParam('priceGreaterThan', 'number', 'the priceGreaterThan of product', false)
            .addResponse(200, 'A list of product', '#/components/schemas/ProductPaginationResponse');

        router.route("/").get(
            this.use(productcontroller.findAll));

        // Route: Update Product
        swaggerBuilder.addRoute('/api/v1/product/{id}', 'put', 'Update a product by ID', ['Product'])
            .addPathParam('id', 'string', 'product id', true)
            .addFormField('name', 'string', 'the name of product', false)
            .addFormField('description', 'string', 'the description of product', false)
            .addFormField('price', 'string', 'the price of product', false)
            .addFileUpload('images', 'imagesto upload', true)
            .addResponse(200, 'Updated successfully', '#/components/schemas/UpdateProductResponse');

        router.route("/:id").put(
            userauthmiddlewares.authorizeUser('*'),
            this.upload.defaultUpload(process.env.DEFAULT_UPLOAD || './public/uploads/default/' + 'images', "-images-").array("images"),
            this.use(productcontroller.update));

        // Route: Delete Product by ID
        swaggerBuilder.addRoute('/api/v1/product/{id}', 'delete', 'Delete a product by ID', ['Product'])
            .addPathParam('id', 'string', 'product id', true)
            .addResponse(200, 'Deleted successfully', '#/components/schemas/DeleteProductResponse');

        router.route("/:id").delete(
            userauthmiddlewares.authorizeUser('*'),
            this.use(productcontroller.delete));

        // Route: Get Product by ID
        swaggerBuilder.addRoute('/api/v1/product/{id}', 'get', 'Get one product by ID', ['Product'])
            .addPathParam('id', 'string', 'product id', true)
            .addResponse(200, 'One Product', '#/components/schemas/FindProductResponse');

        router.route("/:id").get(
            this.use(productcontroller.findOne));


        // Save Swagger routes to module spec folder
        swaggerBuilder.saveToModuleSpecFolder('product', 'crud.product')


        return router
    }
}