require("dotenv").config();
const express = require("express");
const cors = require('cors');
const path = require('path');
const { connectDB, mongoStatus } = require("../config/db");
const { handleMulterError } = require("../middleware/uploadMiddleware");
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const serverio = http.createServer(app);

// File upload size limits - Increased to 200MB for large database imports
app.use(express.json({ limit: "200mb" }));
app.use(express.urlencoded({ extended: true, limit: "200mb" }));

// Serve static files from uploads directory with CORS headers
app.use('/uploads', cors(), express.static(path.join(__dirname, '../uploads')));

connectDB();
// Configure CORS for both development and production
const allowedOrigins = [
  // Development origins
  'http://localhost:3000',
  'http://localhost:5173',
  'http://localhost:5174',
  'http://localhost:5175',
  'http://localhost:5179',
  'http://localhost:5180',
  'http://localhost:8080',
  // Production origins - Add your live domain here
  'https://your-frontend-domain.com',
  'https://www.your-frontend-domain.com',
  'https://server.shridevdarshan.com'
];

// Add environment-specific origins
if (process.env.NODE_ENV === 'production') {
  // Add production-specific origins
  if (process.env.FRONTEND_URL) {
    allowedOrigins.push(process.env.FRONTEND_URL);
  }
} else {
  // Development mode - be more permissive
  allowedOrigins.push('http://localhost:*');
}

app.use(cors({
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);

    // Check if origin is allowed
    if (allowedOrigins.indexOf(origin) !== -1) {
      return callback(null, true);
    }

    // Check for localhost wildcards in development
    if (process.env.NODE_ENV !== 'production') {
      // Allow any localhost origin
      if (origin.startsWith('http://localhost:')) {
        return callback(null, true);
      }
    }

    // Check dynamic allowed origins
    const isAllowed = allowedOrigins.some(allowedOrigin => {
      if (allowedOrigin.endsWith('*')) {
        return origin.startsWith(allowedOrigin.slice(0, -1));
      }
      return origin === allowedOrigin;
    });

    if (isAllowed) {
      return callback(null, true);
    }

    // For development, we can be more permissive if needed, or stick to the list
    // console.log('Origin blocked by CORS:', origin);
    // return callback(new Error('Not allowed by CORS'));
    // Fallback for now to allow local development
    return callback(null, true);
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept', 'Origin'],
  credentials: true
}));

const io = new Server(serverio, {
  cors: {
    origin: "*",
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS']
  }
});

// Handle preflight requests
app.use((req, res, next) => {
  if (req.method === 'OPTIONS') {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With, Accept, Origin');
    return res.sendStatus(200);
  }
  next();
});

const authroutes = require("../routes/AuthRoutes");
const testingroutes2 = require("../routes/tessstRoutes");
const storyRoutes = require("../routes/StoryRoutes");
const postRoutes = require("../routes/PostRoutes");
const categoryRoutes = require("../routes/CategoryRoutes");
const mandirRoutes = require("../routes/MandirRoutes");
const pujaRoutes = require("../routes/PujaRoutes");
const pujaBookingRoutes = require("../routes/PujaBookingRoutes");
const bannerRoutes = require("../routes/BannerRoutes");
const quickAccessRoutes = require("../routes/QuickAccessRoutes");
const settingsRoutes = require("../routes/SettingsRoutes");
const uploadRoutes = require("../routes/UploadRoutes");
const acharyaRoutes = require("../routes/AcharyaRoutes");
const paymentRoutes = require("../routes/PaymentRoutes");
const shopRoutes = require("../routes/ShopRoutes");
const sahityaRoutes = require("../routes/SahityaRoutes");
const samuhikPoojaRoutes = require("../routes/SamuhikPoojaRoutes");
const cartRoutes = require("../routes/CartRoutes");
const panchangRoutes = require("../routes/PanchangRoutes");
const kundaliRoutes = require("../routes/KundaliRoutes");
const KundalimilanRoutes = require("../routes/KundalimilanRoutes");
const walletRoutes = require("../routes/WalletRoutes");
const statusRoutes = require("../routes/StatusRoutes");
const chadhawaRoutes = require("../routes/ChadhawaRoutes");
const prasadRoutes = require("../routes/PrasadRoutes");
const rashifalRoutes = require("../routes/RashifalRoutes");
const festivalRoutes = require("../routes/FestivalRoutes");
const jyotishacharyaRoutes = require("../routes/JyotishacharyaRoutes");
const databaseRoutes = require("../routes/DatabaseRoutes");
const languageRoutes = require("../routes/languageRoutes");
const addressRoutes = require("../routes/addressRoutes");
const couponRoutes = require("../routes/CouponRoutes");
const wishlistRoutes = require("../routes/WishlistRoutes");
const ReviewRoutes = require("../routes/ReviewRoutes");
const calendarRoutes = require("../routes/calendarRoutes");
const chatRoutes = require("../routes/chatRoutes");

app.set("trust proxy", 1);

// Authentication routes
app.use("/auth/", authroutes);

// Testing routes
app.use("/testing2/", testingroutes2);

// Main feature routes
app.use("/api/stories", storyRoutes);
app.use("/api/posts", postRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/mandirs", mandirRoutes);
app.use("/api/pujas", pujaRoutes);
app.use("/api/puja", pujaBookingRoutes);
app.use("/api/banners", bannerRoutes);
app.use("/api/quickaccess", quickAccessRoutes);
app.use("/api/settings", settingsRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/acharyas", acharyaRoutes);
app.use("/api/payment", paymentRoutes);
app.use("/api/shop", shopRoutes);
app.use("/api/sahitya", sahityaRoutes);
app.use("/api/samuhik-pooja", samuhikPoojaRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/panchang", panchangRoutes);
app.use("/api/kundali", kundaliRoutes);
app.use("/api/kundalimilan", KundalimilanRoutes);
app.use("/api/wallet", walletRoutes);
app.use("/api/status", statusRoutes);
app.use("/api/chadhawa", chadhawaRoutes);
app.use("/api/prasad", prasadRoutes);
app.use("/api/rashifal", rashifalRoutes);
app.use("/api/festival", festivalRoutes);
app.use("/api/jyotishacharyas", jyotishacharyaRoutes);
app.use("/api/database", databaseRoutes);
app.use("/api/language", languageRoutes);
app.use("/api/address", addressRoutes);
app.use("/api/coupons", couponRoutes);
app.use("/api/wishlists", wishlistRoutes);
app.use("/api/review", ReviewRoutes);
app.use("/api/calendar", calendarRoutes);
app.use("/api/chats", chatRoutes);

// Multer error handling middleware (must be after all routes that use multer)
app.use(handleMulterError);

//root route
app.get("/", (req, res) => {
  res.send(`Shri Dev Darshan App works properly! Mongo connection ${mongoStatus.message}`);
});

io.on("connection", (socket) => {
  // 1. Send the connected user their own ID
  socket.emit("me", socket.id);

  // ✅ join personal room
  socket.on("join", (userId) => {
    socket.join(userId);
  });

  // ✅ caller sends call
  socket.on("callUser", (data) => {
    io.to(data.userToCall).emit("callUser", {
      signal: data.signalData,
      from: data.from,
      name: data.name,
      chatid: data.chatid
    });
  });

  // ✅ receiver answers
  socket.on("answerCall", (data) => {
    io.to(data.to).emit("callAccepted", data.signal);
  });

  // ✅ end call
  socket.on("endCall", (data) => {
    io.to(data.to).emit("callEnded", data);
  });

  // ✅ busy
  socket.on("userBusy", (data) => {
    io.to(data.to).emit("userBusy");
  });

  socket.on("disconnect", () => {
    socket.broadcast.emit("callEnded");
  });

  socket.on('join_chat', (chatId) => {
    socket.join(chatId);
  });

  socket.on('join_all_user_rooms', (chatIds) => {
    if (Array.isArray(chatIds)) {
      chatIds.forEach(id => socket.join(id));
      console.log(`User joined ${chatIds.length} rooms for background updates`);
    }
  });

  socket.on('send_message', (data) => {
    // Broadcast the message ONLY to people in that specific chatId room
    if (data.chatId) {
      io.to(data.chatId).emit('receive_message', data);
    } else {
      // Fallback: broadcast to all (standard behavior)
      io.emit('receive_message', data);
    }
  });

  socket.on('disconnect', () => {
    console.log('User Disconnected', socket.id);
  });
});

const PORT = process.env.PORT || 3001;
const server = serverio.listen(PORT, () =>
  console.log(`server running on port ${PORT}`)
);

// Set timeout for large file uploads (5 minutes)
server.timeout = 300000;

