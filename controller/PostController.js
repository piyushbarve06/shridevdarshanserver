const Post = require("../models/posts");
const Category = require("../models/categoryModel");

// Get all posts
const getAllPosts = async (req, res) => {
  try {
    const { categoryId, page, limit, isActive, search } = req.query;
    let query = {};
    
    if (categoryId) {
      query.categoryId = categoryId;
    }

    // Filter by active status
    if (isActive !== undefined) {
        query.isActive = isActive === 'true';
    }
    
    // Search functionality
    if (search) {
        query.$or = [
            { title: { $regex: search, $options: 'i' } },
            { titlehindi: { $regex: search, $options: 'i' } },
            { subtitle: { $regex: search, $options: 'i' } },
            { subtitlehindi: { $regex: search, $options: 'i' } }
        ];
    }
    
    // Check if pagination is requested
    if (page || limit) {
        const pageNum = parseInt(page) || 1;
        const limitNum = parseInt(limit) || 10;
        const skip = (pageNum - 1) * limitNum;
        
        const posts = await Post.find(query)
            .populate('categoryId', 'name image')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limitNum);
            
        const total = await Post.countDocuments(query);
        
        return res.status(200).json({
          status: 'success',
          message: 'Posts retrieved successfully',
          data: posts,
          pagination: {
            currentPage: pageNum,
            totalPages: Math.ceil(total / limitNum),
            totalItems: total,
            itemsPerPage: limitNum
          }
        });
    }
    
    const posts = await Post.find(query).populate('categoryId', 'name image').sort({ createdAt: -1 });
    return res.status(200).json({
      status: 'success',
      message: 'Posts retrieved successfully',
      data: posts
    });
  } catch (error) {
    console.error('Error in getAllPosts:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// Get post by ID
const getPostById = async (req, res) => {
  try {
    const { id } = req.params;
    const post = await Post.findById(id);
    
    if (!post) {
      return res.status(404).json({
        status: 'error',
        message: 'Post not found'
      });
    }

    return res.status(200).json({
      status: 'success',
      message: 'Post retrieved successfully',
      data: post
    });
  } catch (error) {
    console.error('Error in getPostById:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// Create new post
// postimages can be either file paths (e.g., '/uploads/post/filename.png') or base64 strings for backward compatibility
const createPost = async (req, res) => {
  try {
    const { title, subtitle, titlehindi, subtitlehindi, postimages, categoryId } = req.body;

    if (!title) {
      return res.status(400).json({
        status: 'error',
        message: 'Post title is required'
      });
    }

    if (!postimages || postimages.length === 0) {
      return res.status(400).json({
        status: 'error',
        message: 'At least one image is required'
      });
    }

    let categoryName = '';
    if (categoryId) {
      const category = await Category.findById(categoryId);
      if (category) {
        categoryName = category.name;
      }
    }

    const uid = Math.floor(1000000 + Math.random() * 9000000);
    
    const newPost = new Post({
      uid: uid.toString(),
      title,
      subtitle,
      titlehindi,
      subtitlehindi,
      postimages: postimages || [],
      categoryId: categoryId || null,
      categoryName: categoryName
    });

    await newPost.save();

    // Populate category data before returning
    const populatedPost = await Post.findById(newPost._id).populate('categoryId', 'name image');

    return res.status(201).json({
      status: 'success',
      message: 'Post created successfully',
      data: populatedPost
    });
  } catch (error) {
    console.error('Error in createPost:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// Update post
// postimages can be either file paths (e.g., '/uploads/post/filename.png') or base64 strings for backward compatibility
const updatePost = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, subtitle, titlehindi, subtitlehindi, postimages, categoryId } = req.body;

    const post = await Post.findById(id);
    if (!post) {
      return res.status(404).json({
        status: 'error',
        message: 'Post not found'
      });
    }

    if (postimages && postimages.length === 0) {
      return res.status(400).json({
        status: 'error',
        message: 'At least one image is required'
      });
    }

    let categoryName = post.categoryName;
    if (categoryId && categoryId !== post.categoryId?.toString()) {
      const category = await Category.findById(categoryId);
      if (category) {
        categoryName = category.name;
      }
    }

    const updatedPost = await Post.findByIdAndUpdate(
      id,
      {
        title: title || post.title,
        subtitle: subtitle || post.subtitle,
        titlehindi: titlehindi || post.titlehindi,
        subtitlehindi: subtitlehindi || post.subtitlehindi,
        postimages: postimages || post.postimages,
        categoryId: categoryId || post.categoryId,
        categoryName: categoryName
      },
      { new: true }
    ).populate('categoryId', 'name image');

    return res.status(200).json({
      status: 'success',
      message: 'Post updated successfully',
      data: updatedPost
    });
  } catch (error) {
    console.error('Error in updatePost:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

// Delete post
const deletePost = async (req, res) => {
  try {
    const { id } = req.params;

    const post = await Post.findById(id);
    if (!post) {
      return res.status(404).json({
        status: 'error',
        message: 'Post not found'
      });
    }

    await Post.findByIdAndDelete(id);

    return res.status(200).json({
      status: 'success',
      message: 'Post deleted successfully'
    });
  } catch (error) {
    console.error('Error in deletePost:', error);
    return res.status(500).json({ 
      status: 'error',
      message: 'Internal server error' 
    });
  }
};

module.exports = {
  getAllPosts,
  getPostById,
  createPost,
  updatePost,
  deletePost
};