'use client'
import React from 'react'


type Toast = { id: number; message: string }
const ToastCtx = React.createContext<{ push: (m: string) => void } | null>(null)


export function ToastProvider({ children }: { children: React.ReactNode }) {
    const [toasts, setToasts] = React.useState<Toast[]>([])
    const push = (message: string) => {
    const id = Date.now() + Math.random()
    setToasts((t) => [...t, { id, message }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3500)
}
return (
    <ToastCtx.Provider value={{ push }}>
        {children}
        <div className="fixed bottom-4 right-4 space-y-2">
            {toasts.map((t) => (
                <div key={t.id} className="rounded-2xl shadow-lg bg-black/80 text-white px-4 py-2 text-sm">{t.message}</div>
            ))}
        </div>
    </ToastCtx.Provider>
    )
}


export function useToast() {
    const ctx = React.useContext(ToastCtx)
    if (!ctx) throw new Error('useToast must be used within ToastProvider')
    return ctx
}