import mongoose from "mongoose";

const leadSchema = new mongoose.Schema({
  customerName: {
    type: String,
    required: true
  },
  company: String,
  email: String,
  mobile: String,
  interestedService: String,
  status: {
    type: String,
    enum: ["New", "Contacted", "Interested", "Converted", "Lost"],
    default: "New"
  },
  followUps: [{
    date: Date,
    note: String
  }],
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  }
}, { timestamps: true });

export default mongoose.model("Lead", leadSchema);
