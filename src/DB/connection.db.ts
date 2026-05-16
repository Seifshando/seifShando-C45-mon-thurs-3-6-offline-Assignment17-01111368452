import { connect } from "mongoose";
import { DB_URI } from "../config";

const connectDB = async () => {
  try {
    await connect(DB_URI, {serverSelectionTimeoutMS: 5000});
    console.log(`DB connected successfuly ✔`);
  } catch (error) {
    console.log(`Fail to connect on DB 💥... ${error}`);
  }
};

export default connectDB