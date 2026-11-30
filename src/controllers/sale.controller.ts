import type { RequestHandler } from "express";
import type { ISale, SaleBody, SaleDocument } from "../models/sale.model";
import type { DataListResponse, DataResponse, DeleteResponse, IdParams } from "../types/api";
import Sale from "../models/sale.model";
import CustomError from "../helpers/customError";

// Sale Controller:

type ListHandler = RequestHandler<{}, DataListResponse<SaleDocument>>;
const list: ListHandler = async (req, res) => {
  /*
      #swagger.tags = ["Sales"]
      #swagger.summary = "List Sales"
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
    res.getModelList<ISale>(Sale),
    res.getModelListDetails<ISale>(Sale)
  ])
  res.status(200).send({
    error: false,
    details,
    data,
  });
};

type ReadHandler = RequestHandler<IdParams, DataResponse<SaleDocument | null>>;
const read: ReadHandler = async (req, res) => {
  /*
      #swagger.tags = ["Sales"]
      #swagger.summary = "Get Single Sale"
    */

  const data = await Sale.findOne({ _id: req.params.id });
  if (!data) throw new CustomError('Data is not found', 404)
  res.status(200).send({
    error: false,
    data,
  });
};

type CreateHandler = RequestHandler<{}, DataResponse<SaleDocument>, SaleBody>;
const create: CreateHandler = async (req, res) => {
  /*
    #swagger.tags = ["Sales"]
    #swagger.summary = "Create Sale"
  */

  const data = await Sale.create(req.body);

  res.status(201).send({
    error: false,
    data,
  });
};

type UpdateHandler = RequestHandler<IdParams, DataResponse<SaleDocument | null>, Partial<SaleBody>>;
const update: UpdateHandler = async (req, res) => {
  /*
      #swagger.tags = ["Sales"]
      #swagger.summary = "Update Sale"
      #swagger.parameters['body'] = {
        in: 'body',
        required: true,
        schema: {
            "Salename": "test",
            "password": "1234",
            "email": "test@site.com",
            "isActive": true,
            "isStaff": false,
            "isAdmin": false,
        }
      }
    */

  const data = await Sale.findByIdAndUpdate(req.params.id, req.body, {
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
        #swagger.tags = ["Sales"]
        #swagger.summary = "Delete Sale"
    */

  const data = await Sale.findByIdAndDelete(req.params.id)
  if (!data) throw new CustomError('Data is not found or already deleted', 404)
  res.sendStatus(204)
};

export default { list, create, read, update, remove }
