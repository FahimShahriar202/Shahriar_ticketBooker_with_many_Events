import { Router } from "express";
import { bookingController } from "./booking.controller";
import { authMiddleware } from "../../middlewares/auth.middleware";

const bookingRouter = Router();

// 8th api
bookingRouter.post("/", authMiddleware.verifyToken, authMiddleware.authorizedRoles("attendee", "organizer"), bookingController.createBooking);

//9th api
bookingRouter.get("/", authMiddleware.verifyToken, bookingController.getBookings);

//10th api
bookingRouter.patch("/:id/cancel",
authMiddleware.verifyToken,bookingController.cancelBooking);

export default bookingRouter;