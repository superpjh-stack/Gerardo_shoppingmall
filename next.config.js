/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // Local uploads served from /public/uploads — no remotePatterns needed.
    // Add entries here if you later use an external image CDN.
    remotePatterns: [],
  },
}

module.exports = nextConfig
