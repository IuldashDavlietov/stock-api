import type { RequestHandler } from "express";
import type { IProduct, ProductBody, ProductDocument } from "../models/product.model";
import type { DataListResponse, DataResponse, DeleteResponse, IdParams } from "../types/api";
import Product from "../models/product.model";
import CustomError from "../helpers/customError";

// Product Controller:

type ListHandler = RequestHandler<{}, DataListResponse<ProductDocument>>;
const list: ListHandler = async (req, res) => {
  /*
      #swagger.tags = ["Products"]
      #swagger.summary = "List Products"
      #swagger.description = `
        You can send query with endpoint for search[], sort[], page and limit.
        <ul> Examples:
            <li>URL/?<b>search[field1]=value1&search[field2]=value2</b></li>
            <li>URL/?<b>sort[field1]=1&sort[field2]=-1</b></li>
            <li>URL/?<b>page=2&limit=1</b></li>
        </ul>
      `
    */
  const [data, details] = await Promise.all([
    res.getModelList<IProduct>(Product),
    res.getModelListDetails<IProduct>(Product)
  ])
  res.status(200).send({
    error: false,
    details,
    data,
  });
};

type ReadHandler = RequestHandler<IdParams, DataResponse<ProductDocument | null>>;
const read: ReadHandler = async (req, res) => {
  /*
      #swagger.tags = ["Products"]
      #swagger.summary = "Get Single Product"
    */

  const data = await Product.findOne({ _id: req.params.id });
  if (!data) throw new CustomError('Data is not found', 404)
  res.status(200).send({
    error: false,
    data,
  });
};

type CreateHandler = RequestHandler<{}, DataResponse<ProductDocument>, ProductBody>;
const create: CreateHandler = async (req, res) => {
  /*
    #swagger.tags = ["Products"]
    #swagger.summary = "Create Product"
  */

  const data = await Product.create(req.body);

  res.status(201).send({
    error: false,
    data,
  });
};

type UpdateHandler = RequestHandler<IdParams, DataResponse<ProductDocument | null>, Partial<ProductBody>>;
const update: UpdateHandler = async (req, res) => {
  /*
      #swagger.tags = ["Products"]
      #swagger.summary = "Update Product"
      #swagger.parameters['body'] = {
        in: 'body',
        required: true,
        schema: {
            "Productname": "test",
            "password": "1234",
            "email": "test@site.com",
            "isActive": true,
            "isStaff": false,
            "isAdmin": false,
        }
      }
    */

  const data = await Product.findByIdAndUpdate(req.params.id, req.body, {
    runValidators: true,
    returnDocument: "after",
    context: "query",
  })

  if (!data) throw new CustomError("Data is not updated!", 401);
  res.status(202).send({
    error: false,
    data,
  });
}

type RemoveHandler = RequestHandler<IdParams, DeleteResponse>;
const remove: RemoveHandler = async (req, res) => {
  /*
        #swagger.tags = ["Products"]
        #swagger.summary = "Delete Product"
    */

  const data = await Product.findByIdAndDelete(req.params.id)
  if (!data) throw new CustomError('Data is not found or already deleted', 404)
  res.sendStatus(204)
};

export default { list, create, read, update, remove }
