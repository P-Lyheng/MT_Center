require('dotenv').config();

const express = require('express');
const expressLayouts = require('express-ejs-layouts');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const methodOverride = require('method-override');
const path = require('path');
const connectDB = require('./server/config/db');

const app = express();

// Connect to Database
connectDB();

// Body Parser Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Method Override for PUT/DELETE
app.use(methodOverride('_method'));

// Static Files
app.use(express.static('public'));

// Session Configuration
app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  store: MongoStore.create({
    mongoUrl: process.env.MONGODB_URI
  }),
  cookie: {
    maxAge: 1000 * 60 * 60 * 24 * 30 // 30 days
  }
}));

// EJS Setup
app.use(expressLayouts);
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.set('layout', 'layouts/main'); // Default layout
 


// Make user available to all views
app.use((req, res, next) => {
  res.locals.user = req.session.userId || null;
  res.locals.currentPath = req.path;
  next();
});

// Routes
app.use('/', require('./server/routes/main'));
app.use('/admin', require('./server/routes/admin'));


// 404 Error Handler
app.use((req, res) => {
  res.status(404).render('error', {
    title: '404 - Page Not Found',
    message: 'The page you are looking for does not exist.'
  });
});




// ----------------------
// 1. 404 CATCH-ALL ROUTE
// ----------------------
app.use((req, res, next) => {
  const error = new Error('Not Found');
  error.status = 404;
  next(error); // Pass the error to the next handler
});

// ----------------------
// 2. THE MAIN ERROR HANDLER (4-argument function)
// ----------------------
app.use((err, req, res, next) => {
  // Set the status code and title
  res.status(err.status || 500);

  // Render the error page, explicitly passing the 'err' object as 'error'
  res.render('error', { 
      // Pass the full error object to the template
      error: err,
      // Optional: Pass the environment setting (helpful for showing stack trace)
      layout: 'layouts/main', // Adjust if you use a layout file
      currentPath: req.url
  }); 
});






// Start Server
const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📊 Admin panel: http://localhost:${PORT}/admin/login`);
});