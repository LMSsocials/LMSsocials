/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    qualities: [60, 75],
  },
  async rewrites() {
    const apiOrigin = process.env.LOCAL_API_PROXY_ORIGIN
    if (process.env.NODE_ENV !== 'development') return []

    // Only proxy when explicitly requested. Falling back to the deployed site
    // breaks local API routes (including admin pricing) and can also cause
    // local auth cookies to be sent to the wrong origin.
    if (!apiOrigin) return []

    return {
      beforeFiles: [{
        source: '/api/:path*',
        destination: `${apiOrigin.replace(/\/$/, '')}/api/:path*`,
      }],
    }
  },
}

export default nextConfig
