
export const createCrudController = (Model, searchableFields = []) => {
  return {
    // CREATE
    create: async (req, res) => {
      try {
        const item = await Model.create(req.body);
        return res.status(201).json({
          message: "Resource created successfully",
          data: item
        });
      } catch (error) {
        return res.status(400).json({
          message: error.message
        });
      }
    },

    // READ ALL
    getAll: async (req, res) => {
      try {
        const items = await Model.find();
        return res.status(200).json({
          count: items.length,
          data: items
        });
      } catch (error) {
        return res.status(500).json({
          message: error.message
        });
      }
    },

    // SEARCH
    search: async (req, res) => {
      try {
        const filter = {};

        for (const field of searchableFields) {
          if (req.query[field] !== undefined) {
            filter[field] = req.query[field];
          }
        }

        const items = await Model.find(filter);

        return res.status(200).json({
          count: items.length,
          data: items
        });
      } catch (error) {
        return res.status(400).json({
          message: error.message
        });
      }
    },

    // READ ONE
    getById: async (req, res) => {
      try {
        const item = await Model.findById(req.params.id);

        if (!item) {
          return res.status(404).json({
            message: "Resource not found"
          });
        }

        return res.status(200).json(item);
      } catch (error) {
        return res.status(400).json({
          message: "Invalid resource ID"
        });
      }
    },

    // UPDATE
    update: async (req, res) => {
      try {
        const item = await Model.findByIdAndUpdate(
          req.params.id,
          req.body,
          {
            new: true,
            runValidators: true
          }
        );

        if (!item) {
          return res.status(404).json({
            message: "Resource not found"
          });
        }

        return res.status(200).json({
          message: "Resource updated successfully",
          data: item
        });
      } catch (error) {
        return res.status(400).json({
          message: error.message
        });
      }
    },

    // DELETE
    remove: async (req, res) => {
      try {
        const item = await Model.findByIdAndDelete(req.params.id);

        if (!item) {
          return res.status(404).json({
            message: "Resource not found"
          });
        }

        return res.status(200).json({
          message: "Resource deleted successfully"
        });
      } catch (error) {
        return res.status(400).json({
          message: "Invalid resource ID"
        });
      }
    }
  };
};
