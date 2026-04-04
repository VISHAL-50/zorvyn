
const nextConfig = {

 async rewrites() {

  return [

   {

    source: "/api/:path*",

    destination: "http://13.204.65.74:8000/api/:path*"

   }

  ];

 }

};

module.exports = nextConfig;
