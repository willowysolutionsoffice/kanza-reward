// import type { NextConfig } from "next";

// const nextConfig: NextConfig = {
//   /* config options here */
// };

// export default nextConfig;
/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: 'https://kanza-reward.onrender.com/api/:path*', // Change port if your Express runs on different port
      },
    ];
  },
};

export default nextConfig;