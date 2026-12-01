import type { RequestHandler } from "express";
import type { IUser, UserDocument } from "../models/user.model";
import type { ListResponse, IdParams, DataResponse } from "../types/api";
import User from "../models/user.model";
import passwordValidation from "../helpers/passwordValidation";
import CustomError from "../helpers/customError";
import { UserBody } from "../schemas/user";
import { can } from "../middlewares/permissions";
import Token from "../models/token.model";
import { isOwnId } from "../helpers/authUser";

type ListHandler = RequestHandler<{}, ListResponse<IUser>>;
const list: ListHandler = async (req, res) => {
  /*
      #swagger.tags = ["Users"]
      #swagger.summary = "List Users"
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
    res.getModelList<IUser>(User),
    res.getModelListDetails<IUser>(User),
  ]);

  res.status(200).send({
    error: false,
    details,
    data,
  });
};

type ReadHandler = RequestHandler<IdParams, DataResponse<UserDocument | null>>;
const read: ReadHandler = async (req, res) => {
  /*
      #swagger.tags = ["Users"]
      #swagger.summary = "Get Single User"
    */

  const data = await User.findOne({ _id: req.params.id });

  if (!data) throw new CustomError("Data is not found!", 404);

  res.status(200).send({
    error: false,
    data,
  });
};

type CreateHandler = RequestHandler<{}, DataResponse<UserDocument>, UserBody>;
const create: CreateHandler = async (req, res) => {
  /*
    #swagger.tags = ["Users"]
    #swagger.summary = "Create User"
  */

  passwordValidation(req.body.password);
  const data = await User.create(req.body);

  res.status(201).send({
    error: false,
    data,
  });
};

type UpdateHandler = RequestHandler<IdParams, DataResponse<UserDocument | null>, Partial<UserBody>>;
const update: UpdateHandler = async (req, res) => {
  /*
      #swagger.tags = ["Users"]
      #swagger.summary = "Update User"
      #swagger.parameters['body'] = {
        in: 'body',
        required: true,
        schema: {
            "username": "test",
            "password": "1234",
            "email": "test@site.com",
            "isActive": true,
            "isStaff": false,
            "isAdmin": false,
        }
      }
    */

  const { role, isActive, password } = req.body;

  if ((role !== undefined || isActive !== undefined) && !can(req, "update:users"))
    throw new CustomError("NoPermission: You cannot change role or isActive.", 403);

  // An admin must not lock themselves out.
  const isSelf = isOwnId(req.user, req.params.id);
  if (isSelf && (isActive === false || (role !== undefined && role !== req.user?.role)))
    throw new CustomError("You cannot deactivate or demote your own account.", 400);

  // Check before the update: the model hook replaces the password in req.body.
  const mustLogOut = password !== undefined || isActive === false;

  const data = await User.findOneAndUpdate({ _id: req.params.id }, req.body, {
    runValidators: true,
    returnDocument: "after",
  });

  if (!data) throw new CustomError("Update failed, data is not found or already updated", 404);

  if (mustLogOut) await Token.deleteOne({ userId: data._id });

  res.status(202).send({
    error: false,
    data,
  });
};

type RemoveHandler = RequestHandler<IdParams>;
const remove: RemoveHandler = async (req, res) => {
  /*
        #swagger.tags = ["Users"]
        #swagger.summary = "Delete User"
    */

  // The last admin must not disappear by accident.
  if (isOwnId(req.user, req.params.id) && can(req, "delete:users"))
    throw new CustomError("You cannot delete your own admin account.", 400);

  const data = await User.findByIdAndDelete(req.params.id);

  if (!data) throw new CustomError("Data is not found or already deleted.", 404);

  await Token.deleteOne({ userId: data._id });

  res.sendStatus(204);
};

export { list, create, read, update, remove };
