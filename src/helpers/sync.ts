// sync():
import { mongoose } from "../configs/dbConnection";

export default async function sync(): Promise<void> {
  /* REMOVE DATABASE */
  await mongoose.connection.asPromise();
  await mongoose.connection.dropDatabase();
  console.log("- Database and all data DELETED!");


}
