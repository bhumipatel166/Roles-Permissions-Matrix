'use client'


export async function jget<T>(url: string): Promise<T> {
    const res = await fetch(url, { cache: 'no-store' })
    if (!res.ok) throw new Error(`GET ${url} failed: ${res.status}`)
    return res.json()
}


export async function jpatch<T>(url: string, body: unknown): Promise<T> {
    const res = await fetch(url, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    if (!res.ok) throw new Error(`PATCH ${url} failed: ${res.status}`)
    return res.json()
}