const mongoose = require("mongoose");

const jyotishAppointmentSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    jyotishacharyaId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Jyotishacharya",
      required: true,
    },
    bookingDate: {
      type: Date,
      default: Date.now,
    },
    status: {
      type: String,
      enum: ["pending", "confirmed", "completed", "cancelled"],
      default: "pending",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("JyotishAppointment", jyotishAppointmentSchema);
