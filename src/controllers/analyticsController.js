const Zest = require('../models/Zest');
const User = require('../models/user');

// Get user's Zest metrics
exports.getUserZestMetrics = async (req, res) => {
  try {
    const userId = req.params.id;
    const { days = 30 } = req.query;

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));

    // Get user's zests with metrics
    const zests = await Zest.find({
      author: userId,
      createdAt: { $gte: startDate },
      isDeleted: false
    }).select('engagementMetrics views likesCount retweetsCount repliesCount createdAt');

    // Calculate totals
    const totals = zests.reduce((acc, zest) => ({
      totalViews: acc.totalViews + zest.views,
      totalLikes: acc.totalLikes + zest.likesCount,
      totalRetweets: acc.totalRetweets + zest.retweetsCount,
      totalReplies: acc.totalReplies + zest.repliesCount,
      totalEngagements: acc.totalEngagements + zest.engagementMetrics.engagements,
      totalImpressions: acc.totalImpressions + zest.engagementMetrics.impressions
    }), {
      totalViews: 0,
      totalLikes: 0,
      totalRetweets: 0,
      totalReplies: 0,
      totalEngagements: 0,
      totalImpressions: 0
    });

    // Calculate averages
    const zestCount = zests.length;
    const averages = {
      avgViews: zestCount > 0 ? totals.totalViews / zestCount : 0,
      avgEngagementRate: totals.totalImpressions > 0 
        ? (totals.totalEngagements / totals.totalImpressions) * 100 
        : 0
    };

    // Top performing zests
    const topZests = zests
      .sort((a, b) => b.engagementMetrics.engagements - a.engagementMetrics.engagements)
      .slice(0, 5)
      .map(zest => ({
        _id: zest._id,
        content: zest.content.substring(0, 50) + '...',
        engagements: zest.engagementMetrics.engagements,
        views: zest.views
      }));

    res.json({
      message: 'Zest metrics retrieved successfully',
      data: {
        period: `${days} days`,
        zestCount,
        totals,
        averages,
        topZests,
        dailyMetrics: await getDailyMetrics(userId, days)
      }
    });
  } catch (error) {
    console.error('Get zest metrics error:', error);
    res.status(500).json({ message: 'Server error retrieving metrics' });
  }
};

// Helper function for daily metrics
async function getDailyMetrics(userId, days) {
  const dailyData = [];
  for (let i = 0; i < days; i++) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const startOfDay = new Date(date.setHours(0, 0, 0, 0));
    const endOfDay = new Date(date.setHours(23, 59, 59, 999));

    const dailyZests = await Zest.find({
      author: userId,
      createdAt: { $gte: startOfDay, $lte: endOfDay },
      isDeleted: false
    });

    const dailyMetrics = dailyZests.reduce((acc, zest) => ({
      views: acc.views + zest.views,
      engagements: acc.engagements + zest.engagementMetrics.engagements,
      zests: acc.zests + 1
    }), { views: 0, engagements: 0, zests: 0 });

    dailyData.push({
      date: startOfDay.toISOString().split('T')[0],
      ...dailyMetrics
    });
  }
  return dailyData.reverse();
}