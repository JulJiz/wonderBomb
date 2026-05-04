import { useEffect, useRef, useState } from "react"
import { GameCanvas } from "./GameCanvas"
import { io } from "socket.io-client"
import type { Socket } from "socket.io-client"
import { BASE_URL } from "../../consts/api"

interface Player {
    id: string
    size: number
}

interface DeviceMotionEventWithPermission {
    requestPermission?: () => Promise<PermissionState>
}

const MAX_SIZE = 100
const GROWTH_FACTOR = 0.4

export const Game = () => {
    const [players, setPlayers] = useState<Player[]>([])
    const [myId, setMyId] = useState("")
    const [winner, setWinner] = useState<string | null>(null)
    const [sensorActive, setSensorActive] = useState(false)
    const [sensorError, setSensorError] = useState("")
    const sensorActiveRef = useRef(false)
    const socketRef = useRef<Socket | null>(null)
    const myIdRef = useRef("")

    const crecerBola = (magnitude: number) => {
        const currentPlayerId = myIdRef.current

        setPlayers(prev => prev.map(p => 
            p.id === currentPlayerId
                ? { ...p, size: Math.min(MAX_SIZE, p.size + magnitude * GROWTH_FACTOR) }
                : p
        ))
    }

    const handleMotion = (event: DeviceMotionEvent) => {
        if (!sensorActiveRef.current) return

        const acceleration = event.accelerationIncludingGravity ?? event.acceleration
        const x = acceleration?.x ?? 0
        const y = acceleration?.y ?? 0
        const z = acceleration?.z ?? 0
        const magnitude = Math.abs(x) + Math.abs(y) + Math.abs(z)

        crecerBola(magnitude)
        socketRef.current?.emit("shake", { magnitude })
    }

    useEffect(() => {
        const socket = io(BASE_URL, {
            path: "/socket.io"
        })

        socketRef.current = socket

        socket.on("connect", () => {
            const id = socket.id ?? ""
            setMyId(id)
            myIdRef.current = id
        })

        socket.on("game-update", (data: { players: Player[] }) => {
            setPlayers(data.players)
        })

        socket.on("game-over", (data: { winner: string }) => {
            setWinner(data.winner)
        })

        window.addEventListener("devicemotion", handleMotion)

        return () => {
            sensorActiveRef.current = false
            window.removeEventListener("devicemotion", handleMotion)
            socket.disconnect()
            socketRef.current = null
        }
    }, [])

    const activarSensor = async () => {
        if (sensorActiveRef.current) return

        setSensorError("")

        if (typeof DeviceMotionEvent === "undefined") {
            setSensorError("Este navegador no soporta el acelerometro.")
            return
        }

        const MotionEvent = DeviceMotionEvent as unknown as DeviceMotionEventWithPermission

        if (typeof MotionEvent.requestPermission === "function") {
            try {
                const permission = await MotionEvent.requestPermission()

                if (permission !== "granted") {
                    setSensorError("Debes permitir el sensor para jugar.")
                    return
                }
            } catch {
                setSensorError("No se pudo activar el sensor.")
                return
            }
        }

        sensorActiveRef.current = true
        setSensorActive(true)
    }

    if (winner) {
        return (
            <section>
                <h1>{winner === myId ? "💥 ¡Ganaste!" : "💀 ¡Perdiste!"}</h1>
                <p>{winner === myId ? "Tu bola fue la primera en explotar." : "Otra bola exploto primero."}</p>
            </section>
        )
    }

    return (
        <section>
            <h1>💣 WonderBomb</h1>
            <GameCanvas players={players} myId={myId} />
            {!sensorActive && (
                <button onClick={activarSensor}>Activar sensor</button>
            )}
            {sensorError && (
                <p>{sensorError}</p>
            )}
            {sensorActive && (
                <p>Sacude tu telefono para crecer tu bola!</p>
            )}
        </section>
    )
}
