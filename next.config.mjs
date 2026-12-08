/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    qualities: [60, 75],
  },
  async rewrites() {
    const apiOrigin = process.env.LOCAL_API_PROXY_ORIGIN || process.env.AUTH_SITE_URL || 'https://www.lmssocials.com'
    if (process.env.NODE_ENV !== 'development') return []

    // Keep the UI local while using the deployed API when Atlas is blocked.
    return {
      beforeFiles: [{
        source: '/api/:path*',
        destination: `${apiOrigin.replace(/\/$/, '')}/api/:path*`,
      }],
    }
  },
}

export default nextConfig
