
import mongoose from "mongoose";

const reportSchema = new mongoose.Schema(
  {
    // Citizen who submitted this report
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    title: {
      type: String,
      required: true,
      trim: true
    },

    description: {
      type: String,
      required: true
    },

    category: {
      type: String,
      required: true,
      enum: [
        "Pothole",
        "Drainage",
        "Garbage",
        "Streetlight",
        "Water Pipeline",
        "Other"
      ]
    },

    imageUrl: {
      type: String,
      default: ""
    },

    location: {
      address: {
        type: String,
        default: ""
      },
      coordinates: {
        type: [Number],
        default: undefined
      }
    },

    status: {
      type: String,
      enum: ["Pending", "In Progress", "Resolved"],
      default: "Pending"
    },

    priority: {
      type: String,
      enum: ["Low", "Medium", "High"],
      default: "Medium"
    }
  },
  { timestamps: true }
);

const Report = mongoose.model("Report", reportSchema);

export default Report;
