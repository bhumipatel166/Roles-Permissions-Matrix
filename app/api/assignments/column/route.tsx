import { NextResponse } from 'next/server'
import { ColumnBodySchema } from '@/lib/schemas'
import { setColumn } from '@/lib/store'


export async function PATCH(req: Request) {
    const body = await req.json().catch(() => null)
    const parsed = ColumnBodySchema.safeParse(body)
    if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid payload', issues: parsed.error.issues }, { status: 400 })
}


const { roleId, value } = parsed.data


if (Math.random() < 0.1) {
    return NextResponse.json({ error: 'Randomized failure' }, { status: 500 })
}


setColumn(roleId, value)
    return NextResponse.json({ ok: true })
}