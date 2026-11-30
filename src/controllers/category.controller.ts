import type { RequestHandler } from "express";
import type { ICategory, CategoryBody, CategoryDocument } from "../models/category.model";
import type { DataListResponse, DataResponse, DeleteResponse, IdParams } from "../types/api";
import Category from "../models/category.model";
import CustomError from "../helpers/customError";

// Category Controller:

type ListHandler = RequestHandler<{}, DataListResponse<CategoryDocument>>;
const list: ListHandler = async (req, res) => {
  /*
      #swagger.tags = ["Categorys"]
      #swagger.summary = "List Categorys"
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
    res.getModelList<ICategory>(Category),
    res.getModelListDetails<ICategory>(Category)
  ])
  res.status(200).send({
    error: false,
    details,
    data,
  });
};

type ReadHandler = RequestHandler<IdParams, DataResponse<CategoryDocument | null>>;
const read: ReadHandler = async (req, res) => {
  /*
      #swagger.tags = ["Categorys"]
      #swagger.summary = "Get Single Category"
    */

  const data = await Category.findOne({ _id: req.params.id });
  if (!data) throw new CustomError('Data is not found', 404)
  res.status(200).send({
    error: false,
    data,
  });
};

type CreateHandler = RequestHandler<{}, DataResponse<CategoryDocument>, CategoryBody>;
const create: CreateHandler = async (req, res) => {
  /*
    #swagger.tags = ["Categorys"]
    #swagger.summary = "Create Category"
  */

  const data = await Category.create(req.body);

  res.status(201).send({
    error: false,
    data,
  });
};

type UpdateHandler = RequestHandler<IdParams, DataResponse<CategoryDocument | null>, Partial<CategoryBody>>;
const update: UpdateHandler = async (req, res) => {
  /*
      #swagger.tags = ["Categorys"]
      #swagger.summary = "Update Category"
      #swagger.parameters['body'] = {
        in: 'body',
        required: true,
        schema: {
            "Categoryname": "test",
            "password": "1234",
            "email": "test@site.com",
            "isActive": true,
            "isStaff": false,
            "isAdmin": false,
        }
      }
    */

  const data = await Category.findByIdAndUpdate(req.params.id, req.body, {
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
        #swagger.tags = ["Categorys"]
        #swagger.summary = "Delete Category"
    */

  const data = await Category.findByIdAndDelete(req.params.id)
  if (!data) throw new CustomError('Data is not found or already deleted', 404)
  res.sendStatus(204)
};

export default { list, create, read, update, remove }
