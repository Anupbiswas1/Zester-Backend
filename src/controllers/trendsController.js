// Mock function to get trends
exports.getTrendsByPlace = async (req, res) => {
  try {
    const { woeid } = req.params;
    // In a real application, you would fetch trends from a service like Twitter's API
    // For this example, we'll return a mocked list of trends.
    const trends = [
      { name: '#NodeJS', volume: 150000 },
      { name: '#JavaScript', volume: 120000 },
      { name: 'React', volume: 95000 },
      { name: '#MongoDB', volume: 80000 },
      { name: '#API', volume: 75000 },
      { name: '#WebDev', volume: 60000 },
      { name: 'ExpressJS', volume: 55000 },
      { name: '#OpenSource', volume: 45000 },
      { name: '#Coding', volume: 40000 },
      { name: '#Developer', volume: 35000 }
    ];

    res.json({
      message: `Trends for WOEID: ${woeid}`,
      data: trends
    });
  } catch (error) {
    console.error('Get trends error:', error);
    res.status(500).json({ message: 'Server error retrieving trends' });
  }
};