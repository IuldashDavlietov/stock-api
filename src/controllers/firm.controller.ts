import type { RequestHandler } from "express";
import CustomError from "../helpers/customError";
import Firm, { type IFirm, type FirmBody, type FirmDocument } from "../models/firm.model";
import type { ListResponse, DataResponse,  IdParams } from "../types/api";

type ListHandler = RequestHandler<{}, ListResponse<FirmDocument>>;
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
    res.getModelListDetails<IFirm>(Firm),
  ]);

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

  if (!data) throw new CustomError("Data is not found!", 404);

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
      #swagger.parameters['body'] = {
          in: 'body',
          required: true,
          schema: {
              $ref: "#/definitions/Firm"
          }
      }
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
            $ref: "#/definitions/Firm"
          }
        }
      }
    */

  const data = await Firm.findByIdAndUpdate(req.params.id, req.body, {
    runValidators: true,
    returnDocument: "after",
    context: "query",
  });

  if (!data) throw new CustomError("Data is not updated!", 401);

  res.status(202).send({
    error: false,
    data,
  });
};

type RemoveHandler = RequestHandler<IdParams>;
const remove: RemoveHandler = async (req, res) => {
  /*
        #swagger.tags = ["Firms"]
        #swagger.summary = "Delete Firm"
    */

  const result = await Firm.findByIdAndDelete(req.params.id);

  if (!result) throw new CustomError("Data is not found or already deleted.", 404);
  res.sendStatus(204);
};

export  { list, create, read, update, remove };
