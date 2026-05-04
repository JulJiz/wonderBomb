import { createContext, useContext, useState } from "react"
import { getTokens,saveTokens } from "../utils/storage"

interface AuthContextType {
    accessToken: string | null
    login: (tokens: { accessToken: string }) => void
}

const AuthContext = createContext<AuthContextType | null>(null)

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
    const tokens = getTokens()
    const [accessToken, setAccessToken] = useState<string | null>(tokens.accessToken ?? null)

    const login = (_tokens: { accessToken: string }) => {
        saveTokens(_tokens)
        setAccessToken(_tokens.accessToken)
    }

    return (
        <AuthContext.Provider value={{ accessToken, login }}>
            {children}
        </AuthContext.Provider>
    )
}

export const useAuth = () => useContext(AuthContext)
