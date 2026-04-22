import fs from 'fs';
import path from 'path';

// Create logs directory if it doesn't exist
const logsDir = path.join(process.cwd(), 'logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

export enum LogLevel {
  DEBUG = 'DEBUG',
  INFO = 'INFO',
  WARN = 'WARN',
  ERROR = 'ERROR',
}

interface LogEntry {
  timestamp: string;
  level: LogLevel;
  message: string;
  data?: any;
  error?: string;
}

const formatLog = (entry: LogEntry): string => {
  return JSON.stringify(entry);
};

const writeLog = (entry: LogEntry): void => {
  const logFile = path.join(logsDir, `${entry.level.toLowerCase()}.log`);
  const logMessage = formatLog(entry) + '\n';
  
  fs.appendFileSync(logFile, logMessage, 'utf-8');
  
  // Also log to console in development
  if (process.env.NODE_ENV !== 'production') {
    const colors: Record<LogLevel, string> = {
      [LogLevel.DEBUG]: '\x1b[36m', // cyan
      [LogLevel.INFO]: '\x1b[32m',  // green
      [LogLevel.WARN]: '\x1b[33m',  // yellow
      [LogLevel.ERROR]: '\x1b[31m', // red
    };
    const reset = '\x1b[0m';
    console.log(`${colors[entry.level]}[${entry.timestamp}] ${entry.level}: ${entry.message}${reset}`, entry.data || '');
  }
};

export const logger = {
  debug: (message: string, data?: any) => {
    writeLog({
      timestamp: new Date().toISOString(),
      level: LogLevel.DEBUG,
      message,
      data,
    });
  },

  info: (message: string, data?: any) => {
    writeLog({
      timestamp: new Date().toISOString(),
      level: LogLevel.INFO,
      message,
      data,
    });
  },

  warn: (message: string, data?: any) => {
    writeLog({
      timestamp: new Date().toISOString(),
      level: LogLevel.WARN,
      message,
      data,
    });
  },

  error: (message: string, error?: Error | any, data?: any) => {
    writeLog({
      timestamp: new Date().toISOString(),
      level: LogLevel.ERROR,
      message,
      error: error?.stack || error?.message || String(error),
      data,
    });
  },
};
