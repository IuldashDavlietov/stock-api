import type { RequestHandler } from "express";
import CustomError from "../helpers/customError";
import Purchase, { type IPurchase, type PurchaseBody, type PurchaseDocument } from "../models/purchase.model";
import type { ListResponse, DataResponse, IdParams } from "../types/api";
import Product from "../models/product.model";

type ListHandler = RequestHandler<{}, ListResponse<PurchaseDocument>>;
const list: ListHandler = async (req, res) => {
  /*
      #swagger.tags = ["Purchases"]
      #swagger.summary = "List Purchases"
      #swagger.description = `
        You can send query with endpoint for search[], sort[], page and limit.
        <ul> Examples:
            <li>URL/?<b>search[field1]=value1&search[field2]=value2</b></li>
            <li>URL/?<b>sort[field1]=1&sort[field2]=-1</b></li>
            <li>URL/?<b>page=2&limit=1</b></li>
        </ul>
      `
    */

  // parallel fetching
  const [data, details] = await Promise.all([
    res.getModelList<IPurchase>(Purchase, {}, [
      { path: "userId", select: "username" },
      { path: "firmId", select: "name" },
      {
        path: "productId",
        select: "name categoryId brandId",
        populate: [
          { path: "categoryId", select: "name" },
          { path: "brandId", select: "name" },
        ],
      },
    ]),
    res.getModelListDetails<IPurchase>(Purchase),
  ]);

  res.status(200).send({
    error: false,
    details,
    data,
  });
};

type ReadHandler = RequestHandler<IdParams, DataResponse<PurchaseDocument | null>>;
const read: ReadHandler = async (req, res) => {
  /*
      #swagger.tags = ["Purchases"]
      #swagger.summary = "Get Single Purchase"
    */

  const data = await Purchase.findOne({ _id: req.params.id }).populate([
    { path: "userId", select: "username" },
    { path: "firmId", select: "name" },
    {
      path: "productId",
      select: "name categoryId brandId",
      populate: [
        { path: "categoryId", select: "name" },
        { path: "brandId", select: "name" },
      ],
    },
  ]);

  if (!data) throw new CustomError("Data is not found!", 404);

  res.status(200).send({
    error: false,
    data,
  });
};

type CreateHandler = RequestHandler<{}, DataResponse<PurchaseDocument>, PurchaseBody & { userId: string }>;
const create: CreateHandler = async (req, res) => {
  /*
      #swagger.tags = ["Purchases"]
      #swagger.summary = "Create Purchase"
      #swagger.parameters['body'] = {
          in: 'body',
          required: true,
          schema: {
              $ref: "#/definitions/Purchase"
          }
      }
  */

  req.body.userId = req.user?._id || ''

  const data = await Purchase.create(req.body);

  if (data) {
    //* increasing the amount of product we purchased.
    await Product.findByIdAndUpdate(data.productId, { $inc: { quantity: data.quantity } });
  }

  res.status(201).send({
    error: false,
    data,
  });
};

type UpdateHandler = RequestHandler<IdParams, DataResponse<PurchaseDocument | null>, Partial<PurchaseBody>>;
const update: UpdateHandler = async (req, res) => {
  /*
      #swagger.tags = ["Purchases"]
      #swagger.summary = "Update Purchase"
      #swagger.parameters['body'] = {
        in: 'body',
        required: true,
        schema: {
            $ref: "#/definitions/Purchase"
          }
      }
    */

  const currentPurchase = req.body.quantity
    ? await Purchase.findById(req.params.id, "quantity productId").lean()
    : null;

  const data = await Purchase.findByIdAndUpdate(req.params.id, req.body, {
    runValidators: true,
    returnDocument: "after",
    context: "query",
  });

  if (!data) throw new CustomError("Data is not updated!", 401);

  if (req.body.quantity && currentPurchase) {
    const difference = req.body.quantity - currentPurchase.quantity; // 5 - 50 = -45

    //* update  the amount of product with new amount of purchase.
    await Product.findByIdAndUpdate(currentPurchase.productId, { $inc: { quantity: difference } });
  }

  res.status(202).send({
    error: false,
    data,
  });
};

type RemoveHandler = RequestHandler<IdParams>;
const remove: RemoveHandler = async (req, res) => {
  /*
        #swagger.tags = ["Purchases"]
        #swagger.summary = "Delete Purchase"
    */

  const result = await Purchase.findByIdAndDelete(req.params.id);

  if (!result) throw new CustomError("Data is not found or already deleted.", 404);
  res.sendStatus(204);
};

export  { list, create, read, update, remove };
