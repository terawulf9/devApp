/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // wagmi/walletconnect pull in optional native deps; keep webpack quiet about them.
  webpack: (config) => {
    config.externals.push('pino-pretty', 'lokijs', 'encoding');
    // React-Native-only optional dep referenced by the MetaMask SDK — not used on web.
    config.resolve.fallback = {
      ...config.resolve.fallback,
      '@react-native-async-storage/async-storage': false,
    };
    return config;
  },
};

export default nextConfig;
