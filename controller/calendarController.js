
const path = require("path");

const getCalendar = (req, res) => {
  try {
    const { year } = req.params; // ✅ correct
    if (!year) {
      return res.status(400).json({
        status: "error",
        message: "Year is required",
      });
    }    

    const filePath = path.join(__dirname, `../lib/Calendar/${year}.json`);
    const calendardata = require(filePath);

    return res.status(200).json({
      status: "success",
      message: "Calendar retrieved successfully",
      data: calendardata,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      status: "error",
      message: "Calendar file not found or server error",
    });
  }
};

module.exports = { getCalendar };
