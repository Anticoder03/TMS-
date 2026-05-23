const levels = { error: 0, warn: 1, info: 2, debug: 3 };

const log = (level, message, meta = '') => {
  const timestamp = new Date().toISOString();
  const prefix = `[${timestamp}] [${level.toUpperCase()}]`;
  if (level === 'error') console.error(prefix, message, meta);
  else if (level === 'warn') console.warn(prefix, message, meta);
  else console.log(prefix, message, meta);
};

export default {
  error: (msg, meta) => log('error', msg, meta),
  warn: (msg, meta) => log('warn', msg, meta),
  info: (msg, meta) => log('info', msg, meta),
  debug: (msg, meta) => log('debug', msg, meta),
};
