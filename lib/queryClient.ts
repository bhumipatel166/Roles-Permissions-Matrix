"use client";

import { QueryClient } from "@tanstack/react-query";

// Create a singleton QueryClient instance
let client: QueryClient | null = null;

export function getQueryClient() {
    if (!client) {
        client = new QueryClient({
        defaultOptions: {
            queries: {
            refetchOnWindowFocus: false,
            retry: 1,
            },
        },
        });
    }
    return client;
}