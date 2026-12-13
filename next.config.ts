import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["@prisma/client", "prisma", "bcryptjs", "nodemailer"],
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
