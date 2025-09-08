import { NextResponse } from 'next/server'
import { getAssignments } from '@/lib/store'


export async function GET() {
    return NextResponse.json(getAssignments())
}