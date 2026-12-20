const basePath = process.env.NEXT_PUBLIC_BASE_PATH;

/** @type {import('next').NextConfig} */
const nextConfig = basePath === undefined ? {} : {
  basePath,
  output: 'export',
  trailingSlash: true,
};

export default nextConfig;
