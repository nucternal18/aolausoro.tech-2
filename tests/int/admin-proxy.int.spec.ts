import { describe, it, expect } from 'vitest'
import { NextRequest } from 'next/server'
import { proxy } from '../../proxy'

const run = (path: string) => proxy(new NextRequest(`https://portfolio.aolausoro.tech${path}`))

describe('admin proxy', () => {
  it('still blocks create-first-user', () => {
    expect(run('/admin/create-first-user').headers.get('location')).toBe(
      'https://portfolio.aolausoro.tech/admin/login',
    )
  })

  it('tells the two-factor plugin which admin page is being loaded', () => {
    const response = run('/admin/verify-totp')
    expect(response.headers.get('location')).toBeNull()
    expect(response.headers.get('x-middleware-request-x-pathname')).toBe('/admin/verify-totp')
  })
})
