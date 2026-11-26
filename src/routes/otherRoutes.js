
import express from "express";

import {
  Group,
  Thread,
  Album,
  Poll,
  Ticket,
  ShoppingItem,
  Carpool
} from "../models/OtherModels.js";

import { createCrudController } from "../controllers/crudController.js";

const router = express.Router();

const resources = {
  groups: {
    model: Group,
    fields: ["name", "type"]
  },
  threads: {
    model: Thread,
    fields: ["group", "event"]
  },
  albums: {
    model: Album,
    fields: ["event", "name"]
  },
  polls: {
    model: Poll,
    fields: ["event", "createdBy"]
  },
  tickets: {
    model: Ticket,
    fields: ["event"]
  },
  shopping: {
    model: ShoppingItem,
    fields: ["event", "name", "user"]
  },
  carpools: {
    model: Carpool,
    fields: ["event", "driver"]
  }
};

// Select the requested resource
router.param("resource", (req, res, next, resource) => {
  const config = resources[resource];

  if (!config) {
    return res.status(404).json({
      message: "Unknown resource"
    });
  }

  req.crud = createCrudController(config.model, config.fields);
  next();
});

// SEARCH
router.get("/:resource/search", (req, res) => {
  return req.crud.search(req, res);
});

// CREATE
router.post("/:resource", (req, res) => {
  return req.crud.create(req, res);
});

// READ ALL
router.get("/:resource", (req, res) => {
  return req.crud.getAll(req, res);
});

// READ ONE
router.get("/:resource/:id", (req, res) => {
  return req.crud.getById(req, res);
});

// UPDATE
router.put("/:resource/:id", (req, res) => {
  return req.crud.update(req, res);
});

// DELETE
router.delete("/:resource/:id", (req, res) => {
  return req.crud.remove(req, res);
});

export default router;
