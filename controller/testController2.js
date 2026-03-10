const testing = async (req, res) => {
  try {
    return res.status(200).json({
      status: 'success',
      message: 'Testing endpoint working!',
      data: 'Hello from test controller'
    });
  } catch (error) {
    console.error('Error in testing:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

const testing2 = async (req, res) => {
  try {
    return res.status(200).json({
      status: 'success',
      message: 'Testing2 endpoint working!',
      data: 'Hello from test controller 2'
    });
  } catch (error) {
    console.error('Error in testing2:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

const testing3 = async (req, res) => {
  try {
    return res.status(200).json({
      status: 'success',
      message: 'Testing3 endpoint working!',
      data: 'Hello from test controller 3'
    });
  } catch (error) {
    console.error('Error in testing3:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = { 
  testing,
  testing2,
  testing3
};