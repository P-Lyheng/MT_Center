const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/user');
const Post = require('../models/post');
const Category = require('../models/category');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

// Admin login page
router.get('/login', (req, res) => {
  if (req.session && req.session.token) {
    return res.redirect('./dashboard');
  }
  res.render('admin/login', { 
    title: 'Admin Login',
    layout: 'layouts/admin',
    error: null 
  });
});

// Admin login POST
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate
    if (!email || !password) {
      return res.render('admin/login', {
        title: 'Admin Login',
        layout: 'layouts/admin',
        error: 'Please provide email and password'
      });
    }

    // Check for user
    const user = await User.findOne({ email }).select('+password');

    if (!user) {
      return res.render('admin/login', {
        title: 'Admin Login',
        layout: 'layouts/admin',
        error: 'Invalid credentials'
      });
    }

    // Check password
    const isMatch = await user.matchPassword(password);

    if (!isMatch) {
      return res.render('admin/login', {
        title: 'Admin Login',
        layout: 'layouts/admin',
        error: 'Invalid credentials'
      });
    }

    // Create token
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: '30d'
    });

    // Save token to session
    req.session.token = token;
    req.session.userId = user._id;

    res.redirect('/admin/dashboard');
  } catch (error) {
    console.error(error);
    res.render('admin/login', {
      title: 'Admin Login',
      layout: 'layouts/admin',
      error: 'Server error'
    });
  }
});

// Admin logout
router.get('/logout', (req, res) => {
  req.session.destroy();
  res.redirect('/admin/login');
});

// Dashboard
router.get('/dashboard', protect, async (req, res) => {
  try {
    const totalPosts = await Post.countDocuments();
    const publishedPosts = await Post.countDocuments({ status: 'published' });
    const draftPosts = await Post.countDocuments({ status: 'draft' });
    const totalViews = await Post.aggregate([
      { $group: { _id: null, total: { $sum: '$viewsCount' } } }
    ]);

    const recentPosts = await Post.find()
      .populate('category', 'name')
      .populate('author', 'name')
      .sort({ createdAt: -1 })
      .limit(5);

    res.render('admin/dashboard', {
      title: 'Dashboard',
      layout: 'layouts/admin',
      stats: {
        totalPosts,
        publishedPosts,
        draftPosts,
        totalViews: totalViews[0]?.total || 0
      },
      recentPosts
    });
  } catch (error) {
    console.error(error);
    res.status(500).render('error', { message: 'Server Error' });
  }
});

// All posts list
router.get('/posts', protect, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = 10;
    const skip = (page - 1) * limit;

    const posts = await Post.find()
      .populate('category', 'name')
      .populate('author', 'name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const count = await Post.countDocuments();

    res.render('admin/posts', {
      title: 'All Posts',
      layout: 'layouts/admin',
      posts,
      currentPage: page,
      pages: Math.ceil(count / limit)
    });
  } catch (error) {
    console.error(error);
    res.status(500).render('error', { message: 'Server Error' });
  }
});

// Create post page
router.get('/posts/create', protect, async (req, res) => {
  try {
    const categories = await Category.find().sort({ name: 1 });
    
    res.render('admin/post-create', {
      title: 'Create New Post',
      layout: 'layouts/admin',
      categories,
      error: null
    });
  } catch (error) {
    console.error(error);
    res.status(500).render('error', { message: 'Server Error' });
  }
});

// Create post POST
router.post('/posts/create', protect, upload.single('featuredImage'), async (req, res) => {
  try {
    const { title, excerpt, content, category, tags, status, featured } = req.body;

    if (!req.file) {
      const categories = await Category.find().sort({ name: 1 });
      return res.render('admin/post-create', {
        title: 'Create New Post',
        layout: 'layouts/admin',
        categories,
        error: 'Please upload a featured image'
      });
    }

    const post = await Post.create({
      title,
      excerpt,
      content,
      featuredImage: '/img/' + req.file.filename,
      category,
      tags: tags ? tags.split(',').map(tag => tag.trim()) : [],
      status: status || 'draft',
      featured: featured === 'on',
      author: req.user._id
    });

    res.redirect('/admin/posts');
  } catch (error) {
    console.error(error);
    const categories = await Category.find().sort({ name: 1 });
    res.render('admin/post-create', {
      title: 'Create New Post',
      layout: 'layouts/admin',
      categories,
      error: error.message
    });
  }
});

// Edit post page
router.get('/posts/edit/:id', protect, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    const categories = await Category.find().sort({ name: 1 });

    if (!post) {
      return res.status(404).render('error', { message: 'Post not found' });
    }

    res.render('admin/post-edit', {
      title: 'Edit Post',
      layout: 'layouts/admin',
      post,
      categories,
      error: null
    });
  } catch (error) {
    console.error(error);
    res.status(500).render('error', { message: 'Server Error' });
  }
});

// Update post POST
router.post('/posts/edit/:id', protect, upload.single('featuredImage'), async (req, res) => {
  try {
    const { title, excerpt, content, category, tags, status, featured } = req.body;

    let post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).render('error', { message: 'Post not found' });
    }

    // Update fields
    post.title = title;
    post.excerpt = excerpt;
    post.content = content;
    post.category = category;
    post.tags = tags ? tags.split(',').map(tag => tag.trim()) : [];
    post.status = status || 'draft';
    post.featured = featured === 'on';

    // Update image if new one uploaded
    if (req.file) {
      post.featuredImage = '/img/' + req.file.filename;
    }

    await post.save();

    res.redirect('/admin/posts');
  } catch (error) {
    console.error(error);
    const categories = await Category.find().sort({ name: 1 });
    const post = await Post.findById(req.params.id);
    res.render('admin/post-edit', {
      title: 'Edit Post',
      layout: 'layouts/admin',
      post,
      categories,
      error: error.message
    });
  }
});

// Delete post
router.post('/posts/delete/:id', protect, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }

    await post.deleteOne();
    res.redirect('/admin/posts');
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
});

// Categories management
router.get('/categories', protect, authorize('admin'), async (req, res) => {
  try {
    const categories = await Category.find().sort({ name: 1 });

    res.render('admin/categories', {
      title: 'Categories',
      layout: 'layouts/admin',
      categories,
      error: null
    });
  } catch (error) {
    console.error(error);
    res.status(500).render('error', { message: 'Server Error' });
  }
});

// Create category POST
router.post('/categories/create', protect, authorize('admin'), async (req, res) => {
  try {
    const { name, description, color } = req.body;

    await Category.create({ name, description, color });

    res.redirect('/admin/categories');
  } catch (error) {
    console.error(error);
    const categories = await Category.find().sort({ name: 1 });
    res.render('admin/categories', {
      title: 'Categories',
      layout: 'layouts/admin',
      categories,
      error: error.message
    });
  }
});

module.exports = router;