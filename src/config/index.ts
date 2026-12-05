import dotenv from "dotenv";
import path from "path";


//.env file theke read korsi and config banaisi
dotenv.config({
    path: path.join(process.cwd(), ".env")
});

const config = {
    port: Number(process.env.PORT || 5000),
    nodeEnv: process.env.NODE_ENV,
    connection_string: process.env.DATABASE_URL,
    jwt_secret: process.env.JWT_SECRET,
    jwt_expires_in: process.env.JWT_EXPIRES_IN || "30d"
};

export default config;