module.exports = {
  apps: [{
    name: 'xiaoman-study',
    cwd: __dirname,
    script: 'server/start.js',
    interpreter: process.execPath,
    instances: 1,
    exec_mode: 'fork',
    restart_delay: 2000,
    kill_timeout: 5000,
    env: {
      NODE_ENV: 'production',
      HOST: process.env.HOST || '127.0.0.1',
      PORT: process.env.PORT || '3100'
    }
  }]
}
