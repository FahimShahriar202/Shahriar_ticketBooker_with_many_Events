import { Router } from "express";
import { eventController } from "./event.controller";
import { authMiddleware } from "../../middlewares/auth.middleware";

const eventRouter = Router();

//3rd api
eventRouter.post("/",authMiddleware.verifyToken, authMiddleware.authorizedRoles("organizer"), eventController.createEvent
);

//4th api
eventRouter.get("/", eventController.getEvents);

//5th api
eventRouter.get("/:id", eventController.getSingleEvent);


//6th api
eventRouter.patch("/:id", authMiddleware.verifyToken, authMiddleware.authorizedRoles("organizer"), eventController.updateEvent
);

//7th apui
eventRouter.delete(
    "/:id", authMiddleware.verifyToken,
    authMiddleware.authorizedRoles("organizer"), eventController.deleteEvent
);

export default eventRouter;
