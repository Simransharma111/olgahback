import mongoose from "mongoose";

const roomTypeSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  totalRooms: { type: Number, required: true },
  bookedRooms: { type: Number, default: 0 },
});

export default mongoose.model("RoomType", roomTypeSchema);
