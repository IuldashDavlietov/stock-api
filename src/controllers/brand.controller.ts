import type { RequestHandler } from "express";
import type { IBrand, BrandBody, BrandDocument } from "../models/brand.model";
import type { DataListResponse, DataResponse, DeleteResponse, IdParams } from "../types/api";
import Brand from "../models/brand.model";
import CustomError from "../helpers/customError";

// Brand Controller:

type ListHandler = RequestHandler<{}, DataListResponse<BrandDocument>>;
const list: ListHandler = async (req, res) => {
  /*
      #swagger.tags = ["Brands"]
      #swagger.summary = "List Brands"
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
    res.getModelList<IBrand>(Brand),
    res.getModelListDetails<IBrand>(Brand)
  ])
  res.status(200).send({
    error: false,
    details,
    data,
  });
};

type ReadHandler = RequestHandler<IdParams, DataResponse<BrandDocument | null>>;
const read: ReadHandler = async (req, res) => {
  /*
      #swagger.tags = ["Brands"]
      #swagger.summary = "Get Single Brand"
    */

  const data = await Brand.findOne({ _id: req.params.id });
  if (!data) throw new CustomError('Data is not found', 404)
  res.status(200).send({
    error: false,
    data,
  });
};

type CreateHandler = RequestHandler<{}, DataResponse<BrandDocument>, BrandBody>;
const create: CreateHandler = async (req, res) => {
  /*
    #swagger.tags = ["Brands"]
    #swagger.summary = "Create Brand"
  */

  const data = await Brand.create(req.body);

  res.status(201).send({
    error: false,
    data,
  });
};

type UpdateHandler = RequestHandler<IdParams, DataResponse<BrandDocument | null>, Partial<BrandBody>>;
const update: UpdateHandler = async (req, res) => {
  /*
      #swagger.tags = ["Brands"]
      #swagger.summary = "Update Brand"
      #swagger.parameters['body'] = {
        in: 'body',
        required: true,
        schema: {
            "Brandname": "test",
            "password": "1234",
            "email": "test@site.com",
            "isActive": true,
            "isStaff": false,
            "isAdmin": false,
        }
      }
    */

  const data = await Brand.findByIdAndUpdate(req.params.id, req.body, {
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
        #swagger.tags = ["Brands"]
        #swagger.summary = "Delete Brand"
    */

  const data = await Brand.findByIdAndDelete(req.params.id)
  if (!data) throw new CustomError('Data is not found or already deleted', 404)
  res.sendStatus(204)
};

export default { list, create, read, update, remove }
