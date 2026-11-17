/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  webpack: (config) => {
    // @base-org/account (транзитивно через wagmi/connectors) тянет @coinbase/cdp-sdk,
    // который импортирует несуществующие пакеты @x402/*. Эти коннекторы не используются,
    // поэтому исключаем модули из сборки.
    config.resolve.alias = {
      ...config.resolve.alias,
      "@x402/evm": false,
      "@x402/evm/exact/client": false,
      "@x402/evm/upto/client": false,
      "@x402/core/client": false,
      "@x402/svm/exact/client": false,
    };

    return config;
  },
};

export default nextConfig;
