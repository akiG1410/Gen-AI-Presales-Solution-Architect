/** @type {import('next').NextConfig} */
const nextConfig = {
  // typescript: { ignoreBuildErrors: true } — REMOVED per security review.
  // If next build fails on auto-generated .next/dev/types/validator.ts errors,
  // those are Next.js 16 framework issues, not application code errors.
  // The tsc --noEmit gate on application code remains the primary type-safety check.
  images: {
    unoptimized: true,
  },
}

export default nextConfig
