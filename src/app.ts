import express, { type Express } from "express";
const app: Express = express();

import { errorHandler } from "../src/middlewares/errorHandler.js";
import { routeNotFound } from "../src/middlewares/routeHandler.js";

import userRouter from "./routes/user.route.js";
import eventTypeRouter from "./routes/eventType.routes.js";
import publicEventRouter  from "./routes/publicEventType.route.js";
import availabilityRouter from "./routes/availability.route.js";
import bookingRouter from "./routes/booking.route.js";
import googleIntegrationRouter from "./routes/google.route.js";

app.use("/health", (_req, res) => {
  res.json({
    status: "ok",
    date: new Date().toISOString(),
  });
});

// global middleware to deserialize json and urlencoded data to javascript objects. This is necessary for parsing incoming request bodies in a middleware before your handlers, available under the req.body property.
app.use(express.json());
app.use(express.urlencoded({ extended: true }));


// // routes
app.use("/api/v1/users", userRouter);
app.use('/api/v1/eventTypes', eventTypeRouter);
app.use('/api/v1/public', publicEventRouter);
app.use('/api/v1/availability', availabilityRouter);
app.use('/api/v1/bookings', bookingRouter);
app.use('/api/intregrtion/google', googleIntegrationRouter);


// route  middleware
app.use(routeNotFound);

// error middlewarea
app.use(errorHandler);

export { app };
