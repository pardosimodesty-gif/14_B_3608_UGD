class BaseSensor {
  constructor(id, type, unit, threshold) {
    this.id = id;
    this.type = type;
    this.unit = unit;
    this.threshold = threshold;
  }

  isDanger(value) {
    return value > this.threshold;
  }
}

class TemperatureSensor extends BaseSensor {
  constructor(id) {
    super(id, "Temperature", "C", 50);
  }
}

class SmokeSensor extends BaseSensor {
  constructor(id) {
    super(id, "Smoke", "ppm", 300);
  }
}

class SensorFactory {
  static createSensor(type, id) {
    const normalizedType = typeof type === "string" ? type.toLowerCase() : "";
    switch (normalizedType) {
      case "temperature":
        return new TemperatureSensor(id);
      case "smoke":
        return new SmokeSensor(id);
      default:
        throw new Error("Unknown sensor type!");
    }
  }
}

class SensorHub {
  constructor() {
    this.observers = [];
  }

  subscribe(observer) {
    if (!this.observers.includes(observer)) {
      this.observers.push(observer);
    }
  }

  unsubscribe(observer) {
    this.observers = this.observers.filter((obs) => obs !== observer);
  }

  receiveReading(sensor, value) {
    const isDanger = sensor.isDanger(value);
    const status = isDanger ? "DANGER" : "normal";
    console.log(`Reading ${sensor.id}: ${value}${sensor.unit} -> ${status}`);

    if (isDanger) {
      this.observers.forEach((observer) => {
        observer.update(sensor, value);
      });
    }
  }
}

class FireAlarm {
  constructor() {
    this.alarmCount = 0;
  }

  update(sensor, value) {
    this.alarmCount += 1;
    console.log(
      `ALARM! ${sensor.type} sensor ${sensor.id} = ${value}${sensor.unit}`
    );
  }

  summary() {
    console.log(`Total alarm: ${this.alarmCount}`);
  }
}

class MaintenanceApp {
  constructor() {
    this.ticketCount = 0;
  }

  update(sensor, _value) {
    this.ticketCount += 1;
    console.log(`[Maintenance] Ticket #${this.ticketCount} for ${sensor.id}`);
  }

  summary() {
    console.log(`Total tiket maintenance: ${this.ticketCount}`);
  }
}
const hub = new SensorHub();
const alarm = new FireAlarm();
const maint = new MaintenanceApp();

hub.subscribe(alarm);
hub.subscribe(maint);

const t1 = SensorFactory.createSensor("temperature", "T-01");
const s1 = SensorFactory.createSensor("smoke", "S-01");

hub.receiveReading(t1, 35);
hub.receiveReading(t1, 62);
hub.receiveReading(s1, 250);
hub.receiveReading(s1, 420);

hub.unsubscribe(maint);
hub.receiveReading(t1, 75);

maint.summary();
alarm.summary();

try {
  SensorFactory.createSensor("gas", "G-01");
} catch (err) {
  console.log("Error:", err.message);
}