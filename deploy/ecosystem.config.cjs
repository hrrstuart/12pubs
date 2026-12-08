// pm2 keeps the server running, restarts it if it crashes, and starts it again after a reboot.
module.exports = {
  apps: [
    {
      name: "12pubs",
      script: "server/index.js",
      // HOST 127.0.0.1: only Caddy on the same machine can reach the app. STATS_KEY = password for /stats.
      env: { NODE_ENV: "production", PORT: 3000, HOST: "127.0.0.1", STATS_KEY: process.env.STATS_KEY || "" },
      max_memory_restart: "300M",
      time: true, // timestamps in the logs
    },
  ],
};
