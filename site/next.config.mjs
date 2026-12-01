import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(fileURLToPath(import.meta.url));

/** @type {import('next').NextConfig} */
export default {
  reactStrictMode: true,
  serverExternalPackages: ["nodemailer"],
  webpack(config) {
    config.resolve.alias["@"] = root;
    return config;
  },
  async redirects() {
    return [{ source: "/", destination: "/en", permanent: false }];
  },
};
