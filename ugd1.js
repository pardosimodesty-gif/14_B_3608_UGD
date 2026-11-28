class BaseLog {
  constructor(level, message) {
    this.level = level;
    this.message = message;
  }
}

class InfoLog extends BaseLog {
  constructor(message) {
    super("INFO", message);
  }
}

class WarningLog extends BaseLog {
  constructor(message) {
    super("WARNING", message);
  }
}

class ErrorLog extends BaseLog {
  constructor(message) {
    super("ERROR", message);
  }
}

class LogFactory {
  static createLog(level, message) {
    if (typeof message !== "string" || message.trim() === "") {
      throw new Error("Message cannot be empty!");
    }

    const normalizedLevel = typeof level === "string" ? level.toUpperCase() : "";
    switch (normalizedLevel) {
      case "INFO":
        return new InfoLog(message);
      case "WARNING":
        return new WarningLog(message);
      case "ERROR":
        return new ErrorLog(message);
      default:
        throw new Error("Unknown log level!");
    }
  }
}

class AppLogger {
  constructor() {
    if (AppLogger.instance) {
      return AppLogger.instance;
    }
    this.logs = [];
    AppLogger.instance = this;
  }

  add(logOrLevel, message) {
    const logEntry =
      logOrLevel instanceof BaseLog
        ? logOrLevel
        : LogFactory.createLog(logOrLevel, message);
    this.logs.push(logEntry);
  }

  print() {
    this.logs.forEach((log, index) => {
      console.log(`#\${index + 1} [${log.level}]${log.message}`);
    });
  }

  getSummary() {
    const summary = {
      INFO: 0,
      WARNING: 0,
      ERROR: 0,
    };
    this.logs.forEach((log) => {
      if (Object.prototype.hasOwnProperty.call(summary, log.level)) {
        summary[log.level] += 1;
      }
    });
    return summary;
  }

  getErrors() {
    return this.logs
      .filter((log) => log.level === "ERROR")
      .map((log) => log.message);
  }
}
const l1 = new AppLogger();
const l2 = new AppLogger();
console.log("Logger sama:", l1 === l2);

l1.add(LogFactory.createLog("info", "Server started"));
l2.add(LogFactory.createLog("WARNING", "Memory usage 85%"));
l1.add(LogFactory.createLog("error", "Database timeout"));
l2.add(LogFactory.createLog("info", "Retry connection"));

try {
  LogFactory.createLog("debug", "Test");
} catch (err) {
  console.log("Error:", err.message);
}

try {
  LogFactory.createLog("info", "");
} catch (err) {
  console.log("Error:", err.message);
}

l1.print();
console.log(l2.getSummary());
console.log(l1.getErrors());