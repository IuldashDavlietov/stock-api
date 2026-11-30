import type { RequestHandler } from "express";
import type { IPurchase, PurchaseBody, PurchaseDocument } from "../models/purchase.model";
import type { DataListResponse, DataResponse, DeleteResponse, IdParams } from "../types/api";
import Purshase from "../models/purchase.model";
import CustomError from "../helpers/customError";

// Purshase Controller:

type ListHandler = RequestHandler<{}, DataListResponse<PurchaseDocument>>;
const list: ListHandler = async (req, res) => {
  /*
      #swagger.tags = ["Purshases"]
      #swagger.summary = "List Purshases"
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
    res.getModelList<IPurchase>(Purshase),
    res.getModelListDetails<IPurchase>(Purshase)
  ])
  res.status(200).send({
    error: false,
    details,
    data,
  });
};

type ReadHandler = RequestHandler<IdParams, DataResponse<PurchaseDocument | null>>;
const read: ReadHandler = async (req, res) => {
  /*
      #swagger.tags = ["Purshases"]
      #swagger.summary = "Get Single Purshase"
    */

  const data = await Purshase.findOne({ _id: req.params.id });
  if (!data) throw new CustomError('Data is not found', 404)
  res.status(200).send({
    error: false,
    data,
  });
};

type CreateHandler = RequestHandler<{}, DataResponse<PurchaseDocument>, PurchaseBody>;
const create: CreateHandler = async (req, res) => {
  /*
    #swagger.tags = ["Purshases"]
    #swagger.summary = "Create Purshase"
  */

  const data = await Purshase.create(req.body);

  res.status(201).send({
    error: false,
    data,
  });
};

type UpdateHandler = RequestHandler<IdParams, DataResponse<PurchaseDocument | null>, Partial<PurchaseBody>>;
const update: UpdateHandler = async (req, res) => {
  /*
      #swagger.tags = ["Purshases"]
      #swagger.summary = "Update Purshase"
      #swagger.parameters['body'] = {
        in: 'body',
        required: true,
        schema: {
            "Purshasename": "test",
            "password": "1234",
            "email": "test@site.com",
            "isActive": true,
            "isStaff": false,
            "isAdmin": false,
        }
      }
    */

  const data = await Purshase.findByIdAndUpdate(req.params.id, req.body, {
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
        #swagger.tags = ["Purshases"]
        #swagger.summary = "Delete Purshase"
    */

  const data = await Purshase.findByIdAndDelete(req.params.id)
  if (!data) throw new CustomError('Data is not found or already deleted', 404)
  res.sendStatus(204)
};

export default { list, create, read, update, remove }
