import { Router } from "express";
import { getEventTypesByHostIdAndSlug } from "../controllers/eventType.controller.js";

const publicEventRouter: Router = Router();

publicEventRouter.get(
  "/users/:userId/eventTypes/:slug",
  getEventTypesByHostIdAndSlug,
);

export default publicEventRouter;