import express, { type Request, type Response } from "express";
import cors from "cors";
import authRouter from "./modules/auth/auth.routes";

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));


//server running check
app.get("/", (req: Request, res: Response) => {
    res.send("EventHive server is running!!!");
});


//auth function executed
app.use("/api/v1/auth", authRouter);

export default app;