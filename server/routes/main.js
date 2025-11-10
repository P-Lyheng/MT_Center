const express = require("express");
const router = express.Router();
const Post = require("../models/post");
const Category = require("../models/category");

// Home page
router.get("/", async (req, res) => {
  try {
    const featuredPosts = await Post.find({
      status: "published",
      featured: true,
    })
      .populate("category", "name slug")
      .populate("author", "name avatar")
      .sort({ publishedAt: -1 })
      .limit(3);

    const latestPosts = await Post.find({ status: "published" })
      .populate("category", "name slug")
      .populate("author", "name avatar")
      .sort({ publishedAt: -1 })
      .limit(6);

    res.render("index", {
      title: "Home - Mekong Tech Center",
      featuredPosts,
      latestPosts,
    });
  } catch (error) {
    console.error(error);
    res.status(500).render("error", { message: "Server Error" });
  }
});

// All news page
router.get("/news", async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = 9;
    const skip = (page - 1) * limit;

    const category = req.query.category;
    const search = req.query.search;

    let query = { status: "published" };

    if (category) {
      const cat = await Category.findOne({ slug: category });
      if (cat) query.category = cat._id;
    }

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { excerpt: { $regex: search, $options: "i" } },
      ];
    }

    const posts = await Post.find(query)
      .populate("category", "name slug color")
      .populate("author", "name avatar")
      .sort({ publishedAt: -1 })
      .skip(skip)
      .limit(limit);

    const count = await Post.countDocuments(query);
    const categories = await Category.find();

    res.render("news", {
      title: "News - Mekong Tech Center",
      posts,
      categories,
      currentPage: page,
      pages: Math.ceil(count / limit),
      category: category || "",
      search: search || "",
    });
  } catch (error) {
    console.error(error);
    res.status(500).render("error", { message: "Server Error" });
  }
});

// Single news detail
// router.get('/news/:slug', async (req, res) => {
//   try {
//     const post = await Post.findOne({
//       slug: req.params.slug,
//       status: 'published'
//     })
//       .populate('category', 'name slug color')
//       .populate('author', 'name avatar bio');

//     if (!post) {
//       return res.status(404).render('error', {
//         message: 'News not found'
//       });
//     }

//     // Increment views
//     post.viewsCount += 1;
//     await post.save();

//     // Get related posts
//     const relatedPosts = await Post.find({
//       _id: { $ne: post._id },
//       category: post.category._id,
//       status: 'published'
//     })
//       .populate('category', 'name slug')
//       .limit(3);

//     res.render('news-detail', {
//       title: `${post.title} - Mekong Tech Center`,
//       post,
//       relatedPosts
//     });
//   } catch (error) {
//     console.error(error);
//     res.status(500).render('error', { message: 'Server Error' });
//   }
// });
router.get("/news/:slug", async (req, res) => {
  try {
    res.render("news", { title: "news - Mekong Tech Center" });
  } catch (err) {
    console.error(err);
  }
});

// About page
router.get("/about", (req, res) => {
  res.render("about", { title: "About Us - Mekong Tech Center" });
});

// Community page
router.get("/community", (req, res) => {
  res.render("community", { title: "Community - Mekong Tech Center" });
});

// Contact page
router.get("/contact", (req, res) => {
  res.render("contact", { title: "Contact Us - Mekong Tech Center" });
});

module.exports = router;
