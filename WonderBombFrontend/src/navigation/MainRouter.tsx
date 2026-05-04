import { Navigate, Route, Routes } from "react-router-dom"
import { Login } from "../pages/login/Login"
import { Signup } from "../pages/signup/Signup"
import { Game } from "../pages/game/Game"
import { useAuth } from "../contexts/AuthProvider"

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
    const auth = useAuth()
    if (!auth?.accessToken) return <Navigate to="/login" replace />
    return <>{children}</>
}

const PublicRoute = ({ children }: { children: React.ReactNode }) => {
    const auth = useAuth()
    if (auth?.accessToken) return <Navigate to="/game" replace />
    return <>{children}</>
}

export const MainRouter = () => {
    return (
        <Routes>
            <Route path="/login"  element={<PublicRoute><Login /></PublicRoute>} />
            <Route path="/signup" element={<PublicRoute><Signup /></PublicRoute>} />
            <Route path="/game"   element={<ProtectedRoute><Game /></ProtectedRoute>} />
            <Route path="*"       element={<Navigate to="/login" replace />} />
        </Routes>
    )
}
