import { NextResponse } from 'next/server'
import { setAssignment } from '@/lib/store'
import { ToggleBodySchema } from '@/lib/schemas'


export async function PATCH(req: Request) {
    const body = await req.json().catch(() => null)
    const parsed = ToggleBodySchema.safeParse(body)
    if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid payload', issues: parsed.error.issues }, { status: 400 })
}


const { roleId, permissionId, value } = parsed.data


// Simulate occasional failure (for optimistic rollback demo)
if (Math.random() < 0.1) {
    return NextResponse.json({ error: 'Randomized failure' }, { status: 500 })
}


setAssignment(roleId, permissionId, value)
    return NextResponse.json({ ok: true })
}