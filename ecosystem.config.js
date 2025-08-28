module.exports = {
  apps: [{
    name: 'patrimonioueg',
    script: 'dist/index.js',
    cwd: '/home/usuario/patrimonioueg',
    instances: 1,
    autorestart: true,
    watch: false,
    max_memory_restart: '1G',
    env: {
      NODE_ENV: 'production',
      PORT: 3000
    },
    error_file: '/home/usuario/patrimonioueg/logs/err.log',
    out_file: '/home/usuario/patrimonioueg/logs/out.log',
    log_file: '/home/usuario/patrimonioueg/logs/combined.log',
    time: true
  }]
};
