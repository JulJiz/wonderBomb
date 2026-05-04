import express, { Request, Response } from "express"
import { createServer } from "http"
import cors from "cors"
import "dotenv/config"
import { Server } from "socket.io"

import { AuthRouter } from "./routes/auth/auth.router"
import { GameRouter } from "./routes/game/game.router"
import { AuthMiddleware } from "./middlewares/Auth.middleware"
import { addPlayer, removePlayer, growBall, getState } from "./game/game"

const app = express()
const PORT = Number(process.env.PORT ?? 8080)

app.use(cors())
app.use(express.json())

app.use("/auth", AuthRouter)
app.use("/game", AuthMiddleware, GameRouter)

app.get("/", (_req: Request, res: Response) => {
    res.send("WonderBomb Backend")
})

const rawServer = createServer(app)

const io = new Server(rawServer, {
    path: "/socket.io",
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
})

io.on("connection", (socket) => {
    addPlayer(socket.id)
    io.emit("game-update", { players: getState() })

    socket.on("shake", (payload: { magnitude: number }) => {
        const magnitude = Number.isFinite(payload.magnitude) ? payload.magnitude : 0
        const exploded = growBall(socket.id, magnitude)

        io.emit("game-update", { players: getState() })

        if (exploded) {
            io.emit("game-over", { winner: socket.id })
        }
    })

    socket.on("disconnect", () => {
        removePlayer(socket.id)
        io.emit("game-update", { players: getState() })
    })
})

rawServer.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`)
})
