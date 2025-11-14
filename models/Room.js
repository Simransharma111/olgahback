import mongoose from "mongoose";
const RoomSchema = new mongoose.Schema({
  title:String, slug:String, description:String, capacity:Number,
  pricePerNight:Number, images:[String], amenities:[String], totalRooms:Number
}, {timestamps:true});
export default mongoose.model("Room", RoomSchema);
