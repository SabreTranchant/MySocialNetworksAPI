
import express from "express";
import mongoose from "mongoose";

import Event from "../models/Event.js";
import {
  Group,
  Thread,
  Album,
  Poll,
  Ticket,
  ShoppingItem,
  Carpool
} from "../models/OtherModels.js";

const router = express.Router();

const validId = id => mongoose.Types.ObjectId.isValid(id);

const isEventParticipant = (event, userId) => {
  const id = String(userId);

  return (
    event.organizers.some(user => String(user) === id) ||
    event.members.some(user => String(user) === id)
  );
};

const isEventOrganizer = (event, userId) =>
  event.organizers.some(user => String(user) === String(userId));

const invalidIdResponse = res =>
  res.status(400).json({ message: "Invalid ID." });

// THREADS: ADD MESSAGE
router.post("/threads/:threadId/messages", async (req, res) => {
  try {
    const { author, content } = req.body;

    if (!author || !content) {
      return res.status(400).json({
        message: "Author and content are required."
      });
    }

    if (!validId(author) || !validId(req.params.threadId)) {
      return invalidIdResponse(res);
    }

    const thread = await Thread.findById(req.params.threadId);

    if (!thread) {
      return res.status(404).json({ message: "Thread not found." });
    }

    let allowed = false;

    if (thread.event) {
      const event = await Event.findById(thread.event);
      if (event) allowed = isEventParticipant(event, author);
    }

    if (thread.group) {
      const group = await Group.findById(thread.group);
      if (group) {
        allowed =
          group.members.some(user => String(user) === String(author)) ||
          group.admins.some(user => String(user) === String(author));
      }
    }

    if (!allowed) {
      return res.status(403).json({
        message: "Only participants can post messages."
      });
    }

    thread.messages.push({ author, content });
    await thread.save();

    return res.status(201).json({
      message: "Message added successfully.",
      data: thread
    });
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
});

// THREADS: COMMENT ON MESSAGE
router.post(
  "/threads/:threadId/messages/:messageId/comments",
  async (req, res) => {
    try {
      const { author, content } = req.body;

      if (!author || !content) {
        return res.status(400).json({
          message: "Author and content are required."
        });
      }

      if (!validId(author) || !validId(req.params.threadId)) {
        return invalidIdResponse(res);
      }

      const thread = await Thread.findById(req.params.threadId);

      if (!thread) {
        return res.status(404).json({ message: "Thread not found." });
      }

      let allowed = false;

      if (thread.event) {
        const event = await Event.findById(thread.event);
        if (event) allowed = isEventParticipant(event, author);
      }

      if (thread.group) {
        const group = await Group.findById(thread.group);
        if (group) {
          allowed =
            group.members.some(user => String(user) === String(author)) ||
            group.admins.some(user => String(user) === String(author));
        }
      }

      if (!allowed) {
        return res.status(403).json({
          message: "Only participants can comment."
        });
      }

      const message = thread.messages.id(req.params.messageId);

      if (!message) {
        return res.status(404).json({ message: "Message not found." });
      }

      message.comments.push({ author, content });
      await thread.save();

      return res.status(201).json({
        message: "Comment added successfully.",
        data: message
      });
    } catch (error) {
      return res.status(400).json({ message: error.message });
    }
  }
);

// ALBUMS: ADD PHOTO
router.post("/albums/:albumId/photos", async (req, res) => {
  try {
    const { postedBy, url } = req.body;

    if (!postedBy || !url) {
      return res.status(400).json({
        message: "User ID and photo URL are required."
      });
    }

    if (!validId(postedBy) || !validId(req.params.albumId)) {
      return invalidIdResponse(res);
    }

    const album = await Album.findById(req.params.albumId);

    if (!album) {
      return res.status(404).json({ message: "Album not found." });
    }

    const event = await Event.findById(album.event);

    if (!event || !isEventParticipant(event, postedBy)) {
      return res.status(403).json({
        message: "Only event participants can add photos."
      });
    }

    album.photos.push({ url, postedBy });
    await album.save();

    return res.status(201).json({
      message: "Photo added successfully.",
      data: album
    });
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
});

// ALBUMS: COMMENT ON PHOTO
router.post(
  "/albums/:albumId/photos/:photoId/comments",
  async (req, res) => {
    try {
      const { author, content } = req.body;

      if (!author || !content) {
        return res.status(400).json({
          message: "Author and content are required."
        });
      }

      if (!validId(author) || !validId(req.params.albumId)) {
        return invalidIdResponse(res);
      }

      const album = await Album.findById(req.params.albumId);

      if (!album) {
        return res.status(404).json({ message: "Album not found." });
      }

      const event = await Event.findById(album.event);

      if (!event || !isEventParticipant(event, author)) {
        return res.status(403).json({
          message: "Only event participants can comment on photos."
        });
      }

      const photo = album.photos.id(req.params.photoId);

      if (!photo) {
        return res.status(404).json({ message: "Photo not found." });
      }

      photo.comments.push({ author, content });
      await album.save();

      return res.status(201).json({
        message: "Photo comment added successfully.",
        data: photo
      });
    } catch (error) {
      return res.status(400).json({ message: error.message });
    }
  }
);

// POLLS: SUBMIT RESPONSE
router.post(
  "/polls/:pollId/questions/:questionId/responses",
  async (req, res) => {
    try {
      const { participant, selectedAnswer } = req.body;

      if (!participant || !selectedAnswer) {
        return res.status(400).json({
          message: "Participant and selected answer are required."
        });
      }

      if (!validId(participant) || !validId(req.params.pollId)) {
        return invalidIdResponse(res);
      }

      const poll = await Poll.findById(req.params.pollId);

      if (!poll) {
        return res.status(404).json({ message: "Poll not found." });
      }

      const event = await Event.findById(poll.event);

      if (!event || !isEventParticipant(event, participant)) {
        return res.status(403).json({
          message: "Only event participants can answer this poll."
        });
      }

      const question = poll.questions.id(req.params.questionId);

      if (!question) {
        return res.status(404).json({ message: "Question not found." });
      }

      if (!question.answers.includes(selectedAnswer)) {
        return res.status(400).json({
          message: "Selected answer does not exist."
        });
      }

      const alreadyAnswered = question.responses.some(
        response => String(response.participant) === String(participant)
      );

      if (alreadyAnswered) {
        return res.status(409).json({
          message: "This participant has already answered this question."
        });
      }

      question.responses.push({ participant, selectedAnswer });
      await poll.save();

      return res.status(201).json({
        message: "Response recorded successfully.",
        data: question
      });
    } catch (error) {
      return res.status(400).json({ message: error.message });
    }
  }
);

// TICKETING: CREATE TICKET TYPE
router.post("/events/:eventId/ticket-types", async (req, res) => {
  try {
    const { organizer, name, price, quantity } = req.body;

    if (!organizer || !name || price === undefined || quantity === undefined) {
      return res.status(400).json({
        message: "Organizer, name, price and quantity are required."
      });
    }

    if (!validId(organizer) || !validId(req.params.eventId)) {
      return invalidIdResponse(res);
    }

    if (
      !Number.isFinite(Number(price)) ||
      !Number.isFinite(Number(quantity)) ||
      Number(price) < 0 ||
      Number(quantity) < 1 ||
      !Number.isInteger(Number(quantity))
    ) {
      return res.status(400).json({
        message: "Invalid ticket price or quantity."
      });
    }

    const event = await Event.findById(req.params.eventId);

    if (!event) {
      return res.status(404).json({ message: "Event not found." });
    }

    if (event.visibility !== "public") {
      return res.status(400).json({
        message: "Ticketing is only available for public events."
      });
    }

    if (!isEventOrganizer(event, organizer)) {
      return res.status(403).json({
        message: "Only event organizers can create ticket types."
      });
    }

    if (!event.ticketingEnabled) {
      return res.status(400).json({
        message: "Ticketing is not enabled for this event."
      });
    }

    let ticket = await Ticket.findOne({ event: event._id });

    if (!ticket) {
      ticket = new Ticket({
        event: event._id,
        ticketTypes: [],
        purchases: []
      });
    }

    ticket.ticketTypes.push({
      name,
      price: Number(price),
      quantity: Number(quantity)
    });

    await ticket.save();

    return res.status(201).json({
      message: "Ticket type created successfully.",
      data: ticket
    });
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
});

// TICKETING: PURCHASE TICKET
router.post("/events/:eventId/purchases", async (req, res) => {
  try {
    const {
      ticketTypeId,
      firstName,
      lastName,
      fullAddress,
      email
    } = req.body;

    if (!ticketTypeId || !firstName || !lastName || !fullAddress || !email) {
      return res.status(400).json({
        message: "All buyer and ticket information is required."
      });
    }

    if (!validId(req.params.eventId) || !validId(ticketTypeId)) {
      return invalidIdResponse(res);
    }

    const event = await Event.findById(req.params.eventId);

    if (!event || event.visibility !== "public") {
      return res.status(404).json({
        message: "Public event not found."
      });
    }

    if (!event.ticketingEnabled) {
      return res.status(400).json({
        message: "Ticketing is not enabled for this event."
      });
    }

    const ticket = await Ticket.findOne({ event: event._id });

    if (!ticket) {
      return res.status(404).json({
        message: "No ticket types are available."
      });
    }

    const ticketType = ticket.ticketTypes.id(ticketTypeId);

    if (!ticketType) {
      return res.status(404).json({
        message: "Ticket type not found."
      });
    }

    if (ticketType.sold >= ticketType.quantity) {
      return res.status(409).json({
        message: "No tickets remaining."
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (ticket.purchases.some(p => p.email === normalizedEmail)) {
      return res.status(409).json({
        message: "This email has already purchased a ticket for this event."
      });
    }

    ticketType.sold += 1;

    ticket.purchases.push({
      ticketTypeId,
      firstName,
      lastName,
      fullAddress,
      email: normalizedEmail
    });

    await ticket.save();

    return res.status(201).json({
      message: "Ticket purchased successfully.",
      data: ticket.purchases[ticket.purchases.length - 1]
    });
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
});

// SHOPPING LIST: ADD ITEM
router.post("/events/:eventId/shopping", async (req, res) => {
  try {
    const { user, name, quantity, arrivalTime } = req.body;

    if (!user || !name || quantity === undefined || !arrivalTime) {
      return res.status(400).json({
        message: "User, item name, quantity and arrival time are required."
      });
    }

    if (!validId(user) || !validId(req.params.eventId)) {
      return invalidIdResponse(res);
    }

    if (
      !Number.isInteger(Number(quantity)) ||
      Number(quantity) < 1 ||
      !Number.isFinite(Date.parse(arrivalTime))
    ) {
      return res.status(400).json({
        message: "Invalid quantity or arrival time."
      });
    }

    const event = await Event.findById(req.params.eventId);

    if (!event) {
      return res.status(404).json({ message: "Event not found." });
    }

    if (!event.shoppingListEnabled) {
      return res.status(400).json({
        message: "The shopping list is not enabled for this event."
      });
    }

    if (!isEventParticipant(event, user)) {
      return res.status(403).json({
        message: "Only event participants can add shopping items."
      });
    }

    const item = await ShoppingItem.create({
      event: event._id,
      user,
      name,
      quantity: Number(quantity),
      arrivalTime
    });

    return res.status(201).json({
      message: "Shopping item added successfully.",
      data: item
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "This item already exists in the event shopping list."
      });
    }

    return res.status(400).json({ message: error.message });
  }
});

// CARPOOL: CREATE A RIDE
router.post("/events/:eventId/carpools", async (req, res) => {
  try {
    const {
      driver,
      departureLocation,
      departureTime,
      price,
      availableSeats,
      maxTimeDeviation
    } = req.body;

    if (
      !driver ||
      !departureLocation ||
      !departureTime ||
      availableSeats === undefined ||
      maxTimeDeviation === undefined
    ) {
      return res.status(400).json({
        message: "Driver, departure location/time, seats and time deviation are required."
      });
    }

    if (!validId(driver) || !validId(req.params.eventId)) {
      return invalidIdResponse(res);
    }

    if (
      !Number.isInteger(Number(availableSeats)) ||
      Number(availableSeats) < 1 ||
      !Number.isFinite(Number(maxTimeDeviation)) ||
      Number(maxTimeDeviation) < 0 ||
      !Number.isFinite(Date.parse(departureTime)) ||
      (price !== undefined && (!Number.isFinite(Number(price)) || Number(price) < 0))
    ) {
      return res.status(400).json({
        message: "Invalid carpool information."
      });
    }

    const event = await Event.findById(req.params.eventId);

    if (!event) {
      return res.status(404).json({ message: "Event not found." });
    }

    if (!event.carpoolEnabled) {
      return res.status(400).json({
        message: "Carpooling is not enabled for this event."
      });
    }

    if (!isEventParticipant(event, driver)) {
      return res.status(403).json({
        message: "Only event participants can offer a carpool."
      });
    }

    const carpool = await Carpool.create({
      event: event._id,
      driver,
      departureLocation,
      departureTime,
      price: price === undefined ? 0 : Number(price),
      availableSeats: Number(availableSeats),
      maxTimeDeviation: Number(maxTimeDeviation)
    });

    return res.status(201).json({
      message: "Carpool created successfully.",
      data: carpool
    });
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }
});

export default router;
