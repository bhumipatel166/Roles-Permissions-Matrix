"use client";

import { QueryClientProvider } from "@tanstack/react-query";
import { getQueryClient } from "@/lib/queryClient";
import { ToastProvider } from "./ToastProvider";

export default function Providers({ children }: { children: React.ReactNode }) {
    const client = getQueryClient();
    return (
        <QueryClientProvider client={client}>
        <ToastProvider>{children}</ToastProvider>
        </QueryClientProvider>
    );
}
