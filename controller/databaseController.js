const mongoose = require("mongoose");
const fs = require("fs");
const path = require("path");

// Function to load all models to ensure they are registered with Mongoose
const loadModels = () => {
  const modelsPath = path.join(__dirname, "../models");
  fs.readdirSync(modelsPath).forEach((file) => {
    if (file.endsWith(".js")) {
      require(path.join(modelsPath, file));
    }
  });
};

// Export Database
exports.exportDatabase = async (req, res) => {
  try {
    loadModels();
    const models = mongoose.modelNames();
    const data = {};

    for (const modelName of models) {
      const Model = mongoose.model(modelName);
      const docs = await Model.find({});
      data[modelName] = docs;
    }

    res.status(200).json(data);
  } catch (error) {
    console.error("Export Error:", error);
    res.status(500).json({ message: "Error exporting database", error: error.message });
  }
};

// Import Database
exports.importDatabase = async (req, res) => {
  try {
    loadModels();
    const data = req.body;
    
    if (!data || Object.keys(data).length === 0) {
      return res.status(400).json({ message: "No data provided for import" });
    }

    const importStats = {
      success: [],
      errors: []
    };

    // We can execute this in a transaction if MongoDB is a Replica Set
    // For now, we'll process sequentially
    
    for (const [modelName, docs] of Object.entries(data)) {
      if (mongoose.models[modelName]) {
        try {
          const Model = mongoose.model(modelName);
          
          // Clear existing data (Optional: based on requirement, usually import replaces or merges)
          // Here we will use bulkWrite to update existing or insert new to prevent data loss if possible,
          // OR we can choose to deleteMany first. 
          // "Import Database" usually implies restoring state. 
          // Let's go with deleteMany + insertMany for a clean restore, assuming the user wants to restore a backup.
          
          // However, to be safer, let's upsert based on _id
          if (docs.length > 0) {
             const ops = docs.map(doc => ({
               updateOne: {
                 filter: { _id: doc._id },
                 update: { $set: doc },
                 upsert: true
               }
             }));
             await Model.bulkWrite(ops);
          }

          importStats.success.push(`${modelName}: ${docs.length} records processed`);
        } catch (err) {
          console.error(`Error importing ${modelName}:`, err);
          importStats.errors.push(`${modelName}: ${err.message}`);
        }
      } else {
        importStats.errors.push(`${modelName}: Model not found`);
      }
    }

    res.status(200).json({ message: "Import process completed", stats: importStats });
  } catch (error) {
    console.error("Import Error:", error);
    res.status(500).json({ message: "Error importing database", error: error.message });
  }
};
