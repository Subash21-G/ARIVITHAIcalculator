import { signal } from '@angular/core';
interface Characteristic extends EventTarget {
  value?: DataView;
  startNotifications(): Promise<Characteristic>;
}
interface Device extends EventTarget {
  name?: string;
  gatt: {
    connect(): Promise<{
      getPrimaryService(
        name: string,
      ): Promise<{ getCharacteristic(name: string): Promise<Characteristic> }>;
    }>;
    disconnect(): void;
  };
}
export class Wearable {
  private device?: Device;
  private bluetooth = (
    navigator as Navigator & { bluetooth?: { requestDevice(options: unknown): Promise<Device> } }
  ).bluetooth;
  supported = !!this.bluetooth;
  status = signal('Disconnected');
  bpm = signal<number | null>(null);
  busy = signal(false);
  async connect() {
    if (!this.bluetooth || this.busy()) return;
    this.disconnect();
    this.busy.set(true);
    try {
      const device = await this.bluetooth.requestDevice({
        filters: [{ services: ['heart_rate'] }],
      });
      this.device = device;
      device.addEventListener('gattserverdisconnected', () => {
        if (this.device === device) {
          this.status.set('Disconnected');
          this.bpm.set(null);
        }
      });
      const server = await device.gatt.connect();
      const service = await server.getPrimaryService('heart_rate');
      const characteristic = await service.getCharacteristic('heart_rate_measurement');
      characteristic.addEventListener('characteristicvaluechanged', () => {
        if (this.device !== device) return;
        const value = characteristic.value;
        if (!value || value.byteLength < 2) return;
        const wide = !!(value.getUint8(0) & 1);
        if (wide && value.byteLength < 3) return;
        this.bpm.set(wide ? value.getUint16(1, true) : value.getUint8(1));
      });
      await characteristic.startNotifications();
      this.status.set(device.name || 'Heart rate monitor connected');
    } catch {
      this.disconnect();
      this.status.set('Connection failed or cancelled. Try again.');
    } finally {
      this.busy.set(false);
    }
  }
  disconnect() {
    const device = this.device;
    this.device = undefined;
    device?.gatt.disconnect();
    this.bpm.set(null);
    this.status.set('Disconnected');
  }
}
