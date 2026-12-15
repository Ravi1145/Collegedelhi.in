import { NextRequest, NextResponse } from 'next/server'
import { listColleges } from '@/lib/collegeList'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl
    const mapped = await listColleges({
      stream:   searchParams.get('stream')   ?? undefined,
      city:     searchParams.get('city')     ?? undefined,
      featured: searchParams.get('featured') ?? undefined,
      limit:    Number(searchParams.get('limit') ?? '200'),
    })
    return NextResponse.json(
      { colleges: mapped, total: mapped.length },
      { headers: { 'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=60' } }
    )
  } catch (err) {
    console.error('[GET /api/colleges]', err)
    return NextResponse.json({ colleges: [], total: 0 })
  }
}
