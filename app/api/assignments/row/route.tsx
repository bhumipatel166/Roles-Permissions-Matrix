import { NextResponse } from 'next/server'
import { RowBodySchema } from '@/lib/schemas'
import { setRow } from '@/lib/store'


export async function PATCH(req: Request) {
    const body = await req.json().catch(() => null)
    const parsed = RowBodySchema.safeParse(body)
    if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid payload', issues: parsed.error.issues }, { status: 400 })
}


const { permissionId, value } = parsed.data


if (Math.random() < 0.1) {
    return NextResponse.json({ error: 'Randomized failure' }, { status: 500 })
}


setRow(permissionId, value)
    return NextResponse.json({ ok: true })
}