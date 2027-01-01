
require('dotenv').config();

const express = require('express');
const sequelize = require('./util/database');
require('./models/associations');
const path = require('path');


const newUserRouter = require('./router/newUser');
const userLoginRouter = require('./router/userLogin');
const userDashboardRouter = require('./router/userDashboard');
const htmlPageRouter = require('./router/htmlPages');
const serviceRouter = require('./router/service');
const paymentRouter = require('./router/payment');
const appointmentRouter = require('./router/appointment');
const adminRouter = require('./router/admin');

const app = express();

const PORT = process.env.PORT || 5050;

// Parse incoming requests
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files
app.use(express.static(path.join(__dirname, 'public')));
app.use('/css', express.static(path.join(__dirname, 'views/css')));

// Register routes
app.use(htmlPageRouter);
app.use(newUserRouter);
app.use(userLoginRouter);
app.use(userDashboardRouter);
app.use(serviceRouter);
app.use(paymentRouter);
app.use(appointmentRouter);
app.use(adminRouter);

// Start application after database connection
async function startServer() {
    try {
        await sequelize.authenticate();
        console.log('Database connection established successfully.');

        // Creates missing tables; does not force or alter existing tables.
        await sequelize.sync();

        console.log('Database models synchronized successfully.');

        app.listen(PORT, () => {
            console.log(`Server running at http://localhost:${PORT}`);
        });

    } catch (error) {
        console.error('Application startup failed:', error);
        process.exit(1);
    }
}

startServer();

module.exports = app;
