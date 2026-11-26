
import mongoose from "mongoose";

const eventSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    description: {
      type: String,
      default: ""
    },
    startDate: {
      type: Date,
      required: true
    },
    endDate: {
      type: Date,
      required: true
    },
    location: {
      type: String,
      required: true,
      trim: true
    },
    coverImage: {
      type: String,
      default: ""
    },
    visibility: {
      type: String,
      enum: ["public", "private"],
      default: "public"
    },
    organizers: {
      type: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
      }],
      required: true,
      validate: {
        validator: value => value.length >= 1,
        message: "An event must have at least one organizer."
      }
    },
    members: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    }],
    ticketingEnabled: {
      type: Boolean,
      default: false
    },
    shoppingListEnabled: {
      type: Boolean,
      default: false
    },
    carpoolEnabled: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);

eventSchema.pre("validate", function () {
  if (this.startDate && this.endDate && this.endDate <= this.startDate) {
    this.invalidate("endDate", "The end date must be after the start date.");
  }
});

const Event = mongoose.model("Event", eventSchema);

export default Event;
