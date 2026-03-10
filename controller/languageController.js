const languagedata = require('../lib/language.json');

const getLanguage = (req, res) => {
  try {
    // 1. Use .filter() instead of .find() (find only returns ONE item)
    // Note: This only works if you add "isActive": true to the JSON file
    const filteredData = languagedata.filter(item => item.isActive !== false);

    // 2. Local JSON require is not a Promise, so no 'await' needed
    return res.status(200).json({
      status: 'success',
      message: 'Language retrieved successfully',
      data: filteredData
    });
  } catch (error) {
    return res.status(500).json({ status: 'error', message: 'Internal server error' });
  }
};

module.exports = { getLanguage };