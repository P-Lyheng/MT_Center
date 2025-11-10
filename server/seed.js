require("dotenv").config();
const mongoose = require("mongoose");
const slugify = require('slugify');
const User = require("./models/user");
const Category = require("./models/category");
const Post = require("./models/post");

// Connect to MongoDB
mongoose
  .connect(process.env.MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("✅ MongoDB Connected"))
  .catch((err) => {
    console.error("❌ MongoDB Connection Error:", err);
    process.exit(1);
  });

// Sample Data
const seedDatabase = async () => {
  try {
    // Clear existing data
    console.log("🗑️  Clearing existing data...");
    await User.deleteMany({});
    await Category.deleteMany({});
    await Post.deleteMany({});

    // Create Admin User
    console.log("👤 Creating admin user...");
    const adminUser = await User.create({
      name: "Admin User",
      email: "admin@mekongtech.com",
      password: "admin123", // Will be hashed automatically
      role: "admin",
      bio: "System Administrator at Mekong Tech Center",
    });
    console.log("✅ Admin user created!");
    console.log("   Email: admin@mekongtech.com");
    console.log("   Password: admin123");

    // Create Categories
    console.log("\n📁 Creating categories...");
    const rawCategories = [
      {
        name: "Technology",
        description: "Latest tech news and innovations",
        color: "#667eea",
      },
      {
        name: "Programming",
        description: "Coding tutorials and best practices",
        color: "#28a745",
      },
      {
        name: "AI & Machine Learning",
        description: "Artificial intelligence and ML developments",
        color: "#6610f2",
      },
      {
        name: "Web Development",
        description: "Frontend and backend development",
        color: "#fd7e14",
      },
      {
        name: "Mobile Development",
        description: "iOS and Android app development",
        color: "#17a2b8",
      },
      {
        name: "Cybersecurity",
        description: "Security news and best practices",
        color: "#dc3545",
      },
    ];

    // ✅ Automatically add slug from name
    const categoriesWithSlugs = rawCategories.map((cat) => ({
      ...cat,
      slug: cat.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, ""),
    }));

    const categories = await Category.insertMany(categoriesWithSlugs);
    console.log(`✅ ${categories.length} categories created!`);

    // Create Sample Posts
    console.log("\n📝 Creating sample posts...");
    const samplePosts = [
      {
        title: "Getting Started with Node.js and Express",
        excerpt:
          "Learn the fundamentals of building web applications with Node.js and Express framework. Perfect for beginners!",
        content: `
          <h2>Introduction to Node.js</h2>
          <p>Node.js is a powerful JavaScript runtime built on Chrome's V8 engine. It allows developers to build scalable network applications using JavaScript on the server side.</p>
          
          <h3>Why Node.js?</h3>
          <ul>
            <li>Fast and efficient with non-blocking I/O</li>
            <li>JavaScript everywhere (frontend and backend)</li>
            <li>Large ecosystem with npm packages</li>
            <li>Great for real-time applications</li>
          </ul>
          
          <h3>Getting Started with Express</h3>
          <p>Express is a minimal and flexible Node.js web application framework that provides a robust set of features for web and mobile applications.</p>
          
          <pre><code>const express = require('express');
const app = express();

app.get('/', (req, res) => {
  res.send('Hello World!');
});

app.listen(3000, () => {
  console.log('Server running on port 3000');
});</code></pre>
          
          <h3>Conclusion</h3>
          <p>Node.js and Express provide a powerful combination for building modern web applications. Start building today!</p>
        `,
        featuredImage: "/img/hero.jpeg",
        category: categories[1]._id, // Programming
        author: adminUser._id,
        tags: ["nodejs", "express", "javascript", "backend"],
        status: "published",
        featured: true,
        publishedAt: new Date(),
      },
      {
        title: "The Future of Artificial Intelligence in 2024",
        excerpt:
          "Exploring the latest trends and breakthroughs in AI technology that will shape our future.",
        content: `
          <h2>AI Revolution</h2>
          <p>Artificial Intelligence continues to evolve at an unprecedented pace. From generative AI to autonomous systems, the landscape is changing rapidly.</p>
          
          <h3>Key Trends in 2024</h3>
          <ol>
            <li><strong>Generative AI:</strong> Tools like ChatGPT and DALL-E are becoming mainstream</li>
            <li><strong>AI Ethics:</strong> Growing focus on responsible AI development</li>
            <li><strong>Edge AI:</strong> Moving AI processing closer to data sources</li>
            <li><strong>AI in Healthcare:</strong> Revolutionary diagnostic and treatment tools</li>
          </ol>
          
          <h3>Impact on Society</h3>
          <p>AI is transforming industries from healthcare to finance, education to entertainment. Understanding these changes is crucial for everyone.</p>
          
          <blockquote>
            "AI is not just a technology, it's a fundamental shift in how we solve problems and create value."
          </blockquote>
        `,
        featuredImage: "/img/hero.jpeg",
        category: categories[2]._id, // AI & ML
        author: adminUser._id,
        tags: ["ai", "machine-learning", "future-tech"],
        status: "published",
        featured: true,
        publishedAt: new Date(Date.now() - 86400000), // 1 day ago
      },
      {
        title: "Building Responsive Websites with Bootstrap 5",
        excerpt:
          "Master the art of creating beautiful, responsive websites using Bootstrap 5 framework.",
        content: `
          <h2>Bootstrap 5 Overview</h2>
          <p>Bootstrap 5 is the latest version of the world's most popular frontend framework. It brings major updates and improvements.</p>
          
          <h3>New Features</h3>
          <ul>
            <li>No more jQuery dependency</li>
            <li>Custom CSS properties</li>
            <li>Updated grid system</li>
            <li>Enhanced utility classes</li>
            <li>New components and utilities</li>
          </ul>
          
          <h3>Getting Started</h3>
          <pre><code>&lt;link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css" rel="stylesheet"&gt;</code></pre>
          
          <h3>Building Your First Layout</h3>
          <p>Bootstrap's grid system makes it easy to create responsive layouts. Here's a simple example:</p>
          
          <pre><code>&lt;div class="container"&gt;
  &lt;div class="row"&gt;
    &lt;div class="col-md-6"&gt;Column 1&lt;/div&gt;
    &lt;div class="col-md-6"&gt;Column 2&lt;/div&gt;
  &lt;/div&gt;
&lt;/div&gt;</code></pre>
        `,
        featuredImage: "/img/hero.jpeg",
        category: categories[3]._id, // Web Development
        author: adminUser._id,
        tags: ["bootstrap", "css", "responsive-design", "frontend"],
        status: "published",
        featured: false,
        publishedAt: new Date(Date.now() - 172800000), // 2 days ago
      },
      {
        title: "Cybersecurity Best Practices for 2024",
        excerpt:
          "Essential security measures every developer and organization should implement to stay safe online.",
        content: `
          <h2>Staying Safe in the Digital Age</h2>
          <p>Cybersecurity threats are evolving constantly. Here are the essential practices you need to know.</p>
          
          <h3>Top Security Practices</h3>
          <ol>
            <li><strong>Use Strong, Unique Passwords:</strong> Never reuse passwords across sites</li>
            <li><strong>Enable 2FA Everywhere:</strong> Two-factor authentication is crucial</li>
            <li><strong>Keep Software Updated:</strong> Patches fix security vulnerabilities</li>
            <li><strong>Be Wary of Phishing:</strong> Always verify email sources</li>
            <li><strong>Use a VPN:</strong> Especially on public Wi-Fi networks</li>
          </ol>
          
          <h3>For Developers</h3>
          <ul>
            <li>Sanitize user inputs</li>
            <li>Use HTTPS everywhere</li>
            <li>Implement proper authentication</li>
            <li>Regular security audits</li>
            <li>Keep dependencies updated</li>
          </ul>
        `,
        featuredImage: "/img/hero.jpeg",
        category: categories[5]._id, // Cybersecurity
        author: adminUser._id,
        tags: ["security", "cybersecurity", "best-practices"],
        status: "published",
        featured: true,
        publishedAt: new Date(Date.now() - 259200000), // 3 days ago
      },
      {
        title: "React vs Vue vs Angular: Which to Choose in 2024?",
        excerpt:
          "A comprehensive comparison of the top three JavaScript frameworks to help you make the right choice.",
        content: `
          <h2>The Frontend Framework Battle</h2>
          <p>Choosing the right JavaScript framework can be challenging. Let's compare the top contenders.</p>
          
          <h3>React</h3>
          <p><strong>Pros:</strong></p>
          <ul>
            <li>Huge ecosystem and community</li>
            <li>Flexible and unopinionated</li>
            <li>Great for large applications</li>
            <li>Strong job market</li>
          </ul>
          
          <h3>Vue</h3>
          <p><strong>Pros:</strong></p>
          <ul>
            <li>Easiest to learn</li>
            <li>Great documentation</li>
            <li>Progressive framework</li>
            <li>Excellent performance</li>
          </ul>
          
          <h3>Angular</h3>
          <p><strong>Pros:</strong></p>
          <ul>
            <li>Full-featured framework</li>
            <li>TypeScript by default</li>
            <li>Great for enterprise apps</li>
            <li>Strong opinionated structure</li>
          </ul>
          
          <h3>Conclusion</h3>
          <p>There's no "best" framework - choose based on your project needs, team expertise, and specific requirements.</p>
        `,
        featuredImage: "/img/hero.jpeg",
        category: categories[3]._id, // Web Development
        author: adminUser._id,
        tags: ["react", "vue", "angular", "javascript", "frameworks"],
        status: "draft",
        featured: false,
      },
    ];

    // ✅ Generate slugs for all posts before inserting
    const postsWithSlugs = samplePosts.map(post => ({
      ...post,
      slug: slugify(post.title, { 
        lower: true, 
        strict: true,
        remove: /[*+~.()'"!:@]/g 
      })
    }));

    const posts = await Post.insertMany(postsWithSlugs);
    console.log(`✅ ${posts.length} sample posts created!`);
    
    // Success Summary
    console.log("\n🎉 Database seeded successfully!");
    console.log("\n📊 Summary:");
    console.log(`   Users: ${await User.countDocuments()}`);
    console.log(`   Categories: ${await Category.countDocuments()}`);
    console.log(`   Posts: ${await Post.countDocuments()}`);

    console.log("\n🔐 Login Credentials:");
    console.log("   URL: http://localhost:3000/admin/login");
    console.log("   Email: admin@mekongtech.com");
    console.log("   Password: admin123");

    console.log("\n✅ You can now start your server with: npm run dev");
  } catch (error) {
    console.error("❌ Error seeding database:", error);
  } finally {
    mongoose.connection.close();
    console.log("\n👋 Database connection closed");
  }
};

// Run the seeder
seedDatabase();