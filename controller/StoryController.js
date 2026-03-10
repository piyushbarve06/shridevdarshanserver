const Story = require("../models/storyModel");

// Get all stories
const getAllStories = async (req, res) => {
  try {
    const { page, limit } = req.query;
    
    // Check if pagination is requested
    if (page || limit) {
      const pageNum = parseInt(page) || 1;
      const limitNum = parseInt(limit) || 10;
      const skip = (pageNum - 1) * limitNum;
      
      const stories = await Story.find()
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum);
        
      const total = await Story.countDocuments();
      
      return res.status(200).json({
        status: 'success',
        message: 'Stories retrieved successfully',
        data: stories,
        pagination: {
          currentPage: pageNum,
          totalPages: Math.ceil(total / limitNum),
          totalItems: total,
          itemsPerPage: limitNum
        }
      });
    }

    const stories = await Story.find().sort({ createdAt: -1 });
    return res.status(200).json({
      status: 'success',
      message: 'Stories retrieved successfully',
      data: stories
    });
  } catch (error) {
    console.error('Error in getAllStories:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// Get story by ID
const getStoryById = async (req, res) => {
  try {
    const { id } = req.params;
    const story = await Story.findById(id);
    
    if (!story) {
      return res.status(404).json({
        status: 'error',
        message: 'Story not found'
      });
    }

    return res.status(200).json({
      status: 'success',
      message: 'Story retrieved successfully',
      data: story
    });
  } catch (error) {
    console.error('Error in getStoryById:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// Create new story
const createStory = async (req, res) => {
  try {
    const { storyname, storynameHindi, youtubeLink, storyimages } = req.body;

    if (!storyname) {
      return res.status(400).json({
        status: 'error',
        message: 'Story name is required'
      });
    }

    const uid = Math.floor(1000000 + Math.random() * 9000000);
    
    const newStory = new Story({
      uid: uid.toString(),
      storyname,
      storynameHindi: storynameHindi || null,
      youtubeLink: youtubeLink || null,
      storyimages: storyimages || []
    });

    await newStory.save();

    return res.status(201).json({
      status: 'success',
      message: 'Story created successfully',
      data: newStory
    });
  } catch (error) {
    console.error('Error in createStory:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// Update story
const updateStory = async (req, res) => {
  try {
    const { id } = req.params;
    const { storyname, storynameHindi, youtubeLink, storyimages, lastModified } = req.body;

    const story = await Story.findById(id);
    if (!story) {
      return res.status(404).json({
        status: 'error',
        message: 'Story not found'
      });
    }

    // Check for conflicts if lastModified is provided
    if (lastModified) {
      const storyLastModified = new Date(story.updatedAt).getTime();
      const clientLastModified = new Date(lastModified).getTime();
      
      if (storyLastModified > clientLastModified) {
        // Conflict detected - return current server data for resolution
        return res.status(409).json({
          status: 'conflict',
          message: 'Story has been modified by another user',
          data: {
            current: story,
            conflicts: [
              {
                field: 'storyname',
                serverValue: story.storyname,
                label: 'Story Name'
              },
              {
                field: 'storynameHindi',
                serverValue: story.storynameHindi,
                label: 'Story Name (Hindi)'
              },
              {
                field: 'youtubeLink',
                serverValue: story.youtubeLink,
                label: 'YouTube Link'
              },
              {
                field: 'storyimages',
                serverValue: story.storyimages,
                label: 'Story Images'
              }
            ]
          }
        });
      }
    }

    const updatedStory = await Story.findByIdAndUpdate(
      id,
      {
        storyname: storyname || story.storyname,
        storynameHindi: storynameHindi !== undefined ? storynameHindi : story.storynameHindi,
        youtubeLink: youtubeLink !== undefined ? youtubeLink : story.youtubeLink,
        storyimages: storyimages || story.storyimages
      },
      { new: true }
    );

    return res.status(200).json({
      status: 'success',
      message: 'Story updated successfully',
      data: updatedStory
    });
  } catch (error) {
    console.error('Error in updateStory:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// Delete story
const deleteStory = async (req, res) => {
  try {
    const { id } = req.params;

    const story = await Story.findById(id);
    if (!story) {
      return res.status(404).json({
        status: 'error',
        message: 'Story not found'
      });
    }

    await Story.findByIdAndDelete(id);

    return res.status(200).json({
      status: 'success',
      message: 'Story deleted successfully'
    });
  } catch (error) {
    console.error('Error in deleteStory:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

module.exports = {
  getAllStories,
  getStoryById,
  createStory,
  updateStory,
  deleteStory
};