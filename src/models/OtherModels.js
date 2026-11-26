
import mongoose from "mongoose";

const { Schema, model } = mongoose;

// GROUPS
const groupSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    icon: { type: String, default: "" },
    coverPhoto: { type: String, default: "" },
    type: {
      type: String,
      enum: ["public", "private", "secret"],
      default: "public"
    },
    allowMembersToPost: { type: Boolean, default: true },
    allowMembersToCreateEvents: { type: Boolean, default: false },
    members: {
      type: [{ type: Schema.Types.ObjectId, ref: "User" }],
      validate: {
        validator: value => value.length >= 1,
        message: "A group must have at least one member."
      }
    },
    admins: {
      type: [{ type: Schema.Types.ObjectId, ref: "User" }],
      required: true,
      validate: {
        validator: value => value.length >= 1,
        message: "A group must have at least one administrator."
      }
    }
  },
  { timestamps: true }
);

// DISCUSSION THREADS
const threadSchema = new Schema(
  {
    group: { type: Schema.Types.ObjectId, ref: "Group", default: null },
    event: { type: Schema.Types.ObjectId, ref: "Event", default: null },
    messages: [
      {
        author: {
          type: Schema.Types.ObjectId,
          ref: "User",
          required: true
        },
        content: { type: String, required: true, trim: true },
        comments: [
          {
            author: { type: Schema.Types.ObjectId, ref: "User", required: true },
            content: { type: String, required: true, trim: true },
            createdAt: { type: Date, default: Date.now }
          }
        ],
        createdAt: { type: Date, default: Date.now }
      }
    ]
  },
  { timestamps: true }
);

threadSchema.pre("validate", function () {
  if ((!this.group && !this.event) || (this.group && this.event)) {
    this.invalidate(
      "group",
      "A thread must belong to exactly one group or one event."
    );
  }
});

// PHOTO ALBUMS
const albumSchema = new Schema(
  {
    event: {
      type: Schema.Types.ObjectId,
      ref: "Event",
      required: true
    },
    name: { type: String, required: true, trim: true },
    photos: [
      {
        url: { type: String, required: true },
        postedBy: {
          type: Schema.Types.ObjectId,
          ref: "User",
          required: true
        },
        comments: [
          {
            author: { type: Schema.Types.ObjectId, ref: "User", required: true },
            content: { type: String, required: true, trim: true },
            createdAt: { type: Date, default: Date.now }
          }
        ],
        createdAt: { type: Date, default: Date.now }
      }
    ]
  },
  { timestamps: true }
);

// POLLS
const pollSchema = new Schema(
  {
    event: {
      type: Schema.Types.ObjectId,
      ref: "Event",
      required: true
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    title: { type: String, required: true, trim: true },
    questions: {
      type: [
        {
          text: { type: String, required: true, trim: true },
          answers: {
            type: [{ type: String, required: true }],
            validate: {
              validator: value => value.length >= 2,
              message: "A question must have at least two answers."
            }
          },
          responses: [
            {
              participant: {
                type: Schema.Types.ObjectId,
                ref: "User",
                required: true
              },
              selectedAnswer: { type: String, required: true }
            }
          ]
        }
      ],
      required: true,
      validate: {
        validator: value => value.length >= 1,
        message: "A poll must have at least one question."
      }
    }
  },
  { timestamps: true }
);

// TICKETING
const ticketSchema = new Schema(
  {
    event: {
      type: Schema.Types.ObjectId,
      ref: "Event",
      required: true,
      unique: true
    },
    ticketTypes: [
      {
        name: { type: String, required: true, trim: true },
        price: { type: Number, required: true, min: 0 },
        quantity: { type: Number, required: true, min: 1 },
        sold: { type: Number, default: 0, min: 0 }
      }
    ],
    purchases: [
      {
        ticketTypeId: {
          type: Schema.Types.ObjectId,
          required: true
        },
        lastName: { type: String, required: true, trim: true },
        firstName: { type: String, required: true, trim: true },
        fullAddress: { type: String, required: true, trim: true },
        email: { type: String, required: true, lowercase: true, trim: true },
        purchaseDate: { type: Date, default: Date.now }
      }
    ]
  },
  { timestamps: true }
);

// SHOPPING LIST
const shoppingItemSchema = new Schema(
  {
    event: {
      type: Schema.Types.ObjectId,
      ref: "Event",
      required: true
    },
    name: { type: String, required: true, trim: true },
    quantity: { type: Number, required: true, min: 1 },
    arrivalTime: { type: Date, required: true },
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true
    }
  },
  { timestamps: true }
);

shoppingItemSchema.index({ event: 1, name: 1 }, { unique: true });

// CARPOOL - BONUS
const carpoolSchema = new Schema(
  {
    event: {
      type: Schema.Types.ObjectId,
      ref: "Event",
      required: true
    },
    driver: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    departureLocation: { type: String, required: true, trim: true },
    departureTime: { type: Date, required: true },
    price: { type: Number, default: 0, min: 0 },
    availableSeats: { type: Number, required: true, min: 1 },
    maxTimeDeviation: { type: Number, required: true, min: 0 }
  },
  { timestamps: true }
);

export const Group = model("Group", groupSchema);
export const Thread = model("Thread", threadSchema);
export const Album = model("Album", albumSchema);
export const Poll = model("Poll", pollSchema);
export const Ticket = model("Ticket", ticketSchema);
export const ShoppingItem = model("ShoppingItem", shoppingItemSchema);
export const Carpool = model("Carpool", carpoolSchema);
