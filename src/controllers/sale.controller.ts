import type { RequestHandler } from "express";
import CustomError from "../helpers/customError";
import Sale, { type ISale, type SaleBody, type SaleDocument } from "../models/sale.model";
import type { ListResponse, DataResponse, IdParams } from "../types/api";
import Product from "../models/product.model";

type ListHandler = RequestHandler<{}, ListResponse<SaleDocument>>;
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
    res.getModelList<ISale>(Sale, {}, [
      { path: "userId", select: "username" },
      {
        path: "productId",
        select: "name categoryId brandId",
        populate: [
          { path: "categoryId", select: "name" },
          { path: "brandId", select: "name" },
        ],
      },
    ]),
    res.getModelListDetails<ISale>(Sale),
  ]);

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

  const data = await Sale.findOne({ _id: req.params.id }).populate([
    { path: "userId", select: "username" },
    {
      path: "productId",
      select: "name categoryId brandId",
      populate: [
        { path: "categoryId", select: "name" },
        { path: "brandId", select: "name" },
      ],
    },
  ].flat());

  if (!data) throw new CustomError("Data is not found!", 404);

  res.status(200).send({
    error: false,
    data,
  });
};

type CreateHandler = RequestHandler<{}, DataResponse<SaleDocument>, SaleBody & { userId: string }>;
const create: CreateHandler = async (req, res) => {
  /*
      #swagger.tags = ["Sales"]
      #swagger.summary = "Create Sale"
      #swagger.parameters['body'] = {
          in: 'body',
          required: true,
          schema: {
              $ref: "#/definitions/Sale"
          }
      }
  */

  req.body.userId = req.user?._id ?? ''

  const currentProduct = await Product.findById(req.body.productId);

  if (!currentProduct) throw new CustomError("Product is not found.", 404);

  if (currentProduct.quantity < req.body.quantity)
    throw new CustomError(
      `There is no enough product quantity. Current quantity: ${currentProduct.quantity}`,
      400,
    );

  const data = await Sale.create(req.body);

  if (data) {
    currentProduct.quantity -= data.quantity;
    await currentProduct.save();
  }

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
            $ref: "#/definitions/Sale"
          }
        }
      }
    */

  if (req.body.quantity) {
    const currentSale = await Sale.findById(req.params.id);

    if (!currentSale) throw new CustomError("Sale is not found.", 404);

    const difference = req.body.quantity - currentSale.quantity;

    const updatedProduct = await Product.updateOne(
      { _id: currentSale.productId, quantity: { $gte: difference } },
      {
        $inc: { quantity: -difference },
      },
    );

    if (!updatedProduct) throw new CustomError("thre is no enough proudct-quantity.", 400);
  }

  const data = await Sale.findByIdAndUpdate(req.params.id, req.body, {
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
        #swagger.tags = ["Sales"]
        #swagger.summary = "Delete Sale"
    */

  const result = await Sale.findByIdAndDelete(req.params.id);

  if (!result) throw new CustomError("Data is not found or already deleted.", 404);
  res.sendStatus(204);
};

export  { list, create, read, update, remove };
