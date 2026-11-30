import type { RequestHandler } from "express";
import type { IFirm, FirmBody, FirmDocument } from "../models/firm.model";
import type { DataListResponse, DataResponse, DeleteResponse, IdParams } from "../types/api";
import Firm from "../models/firm.model";
import CustomError from "../helpers/customError";

// Firm Controller:

type ListHandler = RequestHandler<{}, DataListResponse<FirmDocument>>;
const list: ListHandler = async (req, res) => {
  /*
      #swagger.tags = ["Firms"]
      #swagger.summary = "List Firms"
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
    res.getModelList<IFirm>(Firm),
    res.getModelListDetails<IFirm>(Firm)
  ])
  res.status(200).send({
    error: false,
    details,
    data,
  });
};

type ReadHandler = RequestHandler<IdParams, DataResponse<FirmDocument | null>>;
const read: ReadHandler = async (req, res) => {
  /*
      #swagger.tags = ["Firms"]
      #swagger.summary = "Get Single Firm"
    */

  const data = await Firm.findOne({ _id: req.params.id });
  if (!data) throw new CustomError('Data is not found', 404)
  res.status(200).send({
    error: false,
    data,
  });
};

type CreateHandler = RequestHandler<{}, DataResponse<FirmDocument>, FirmBody>;
const create: CreateHandler = async (req, res) => {
  /*
    #swagger.tags = ["Firms"]
    #swagger.summary = "Create Firm"
  */

  const data = await Firm.create(req.body);

  res.status(201).send({
    error: false,
    data,
  });
};

type UpdateHandler = RequestHandler<IdParams, DataResponse<FirmDocument | null>, Partial<FirmBody>>;
const update: UpdateHandler = async (req, res) => {
  /*
      #swagger.tags = ["Firms"]
      #swagger.summary = "Update Firm"
      #swagger.parameters['body'] = {
        in: 'body',
        required: true,
        schema: {
            "Firmname": "test",
            "password": "1234",
            "email": "test@site.com",
            "isActive": true,
            "isStaff": false,
            "isAdmin": false,
        }
      }
    */

  const data = await Firm.findByIdAndUpdate(req.params.id, req.body, {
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
        #swagger.tags = ["Firms"]
        #swagger.summary = "Delete Firm"
    */

  const data = await Firm.findByIdAndDelete(req.params.id)
  if (!data) throw new CustomError('Data is not found or already deleted', 404)
  res.sendStatus(204)
};

export default { list, create, read, update, remove }
