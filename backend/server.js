require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const taskRoutes = require('./routes/taskRoutes');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.send('API Running');
});

app.use('/api/tasks', taskRoutes);

// Unknown routes
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Central error handler (also catches errors from async routes in Express 5)
app.use((err, req, res, next) => {
  if (err.name === 'ValidationError') {
    return res.status(400).json({ message: err.message });
  }
  if (err.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid id' });
  }
  // Bad JSON body, payload too large, etc.
  if (err.status && err.status < 500) {
    return res.status(err.status).json({ message: err.message });
  }
  console.error(err);
  res.status(500).json({ message: 'Server error' });
});

const { MONGO_URI, PORT = 5000 } = process.env;

const startServer = async () => {
  if (!MONGO_URI) {
    console.error('MONGO_URI is missing. Add it to your .env file.');
    process.exit(1);
  }

  try {
    await mongoose.connect(MONGO_URI, {
      serverSelectionTimeoutMS: 10000
    });
    console.log('MongoDB Atlas connected successfully');

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Database connection failed:', error);
    console.error(
      'Check: 1) username/password in MONGO_URI (URL-encode special characters), ' +
        '2) your IP is allowed in Atlas > Network Access, ' +
        '3) the database user exists in Atlas > Database Access.'
    );
    process.exit(1); // don't leave a half-working server running
  }
};

startServer();
