import { NextResponse } from 'next/server'
import { getPermissions } from '@/lib/store'


export async function GET() {
    return NextResponse.json(getPermissions())
}