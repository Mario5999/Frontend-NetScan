import { useCallback, useEffect, useRef, useState } from 'react';
import Zeroconf, { type Service } from 'react-native-zeroconf';

export type NetworkDevice = {
  ip: string;
  name: string;
  ports: number[];
  isGateway: boolean;
};

type DeviceMap = Map<string, NetworkDevice>;
const UNKNOWN_DEVICE_NAME = 'Dispositivo desconocido';
const MAX_SCAN_TARGETS = 1024;
const DEVICE_SCAN_PORTS = [22, 80, 135, 139, 443, 445, 554, 631, 8008, 8009, 8080, 8443, 9100];
const MDNS_SERVICE_TYPES = [
  'http', 'https', 'googlecast', 'airplay', 'raop', 'ipp', 'printer', 'smb', 'ssh',
  'workstation', 'device-info',
];

export type WifiDeviceScanResult = {
  devices: NetworkDevice[];
  errorMessage: string | null;
};

export function useWifiDevicesScanner() {
  const [devices, setDevices] = useState<NetworkDevice[]>([]);
  const [isScanning, setIsScanning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [scanCompleted, setScanCompleted] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const deviceMapRef = useRef<DeviceMap>(new Map());
  const zeroconfRef = useRef<Zeroconf | null>(null);
  const cancelScanRef = useRef<(() => void) | null>(null);
  const finishTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const scanActiveRef = useRef(false);

  const stopDiscovery = useCallback(() => {
    if (finishTimerRef.current) {
      clearTimeout(finishTimerRef.current);
      finishTimerRef.current = null;
    }
    cancelScanRef.current?.();
    cancelScanRef.current = null;
    zeroconfRef.current?.stop();
    zeroconfRef.current?.removeDeviceListeners();
    zeroconfRef.current = null;
  }, []);

  const resolveScanRef = useRef<((result: WifiDeviceScanResult) => void) | null>(null);

  const finishScan = useCallback((scanError: string | null = null) => {
    const finalDevices = Array.from(deviceMapRef.current.values()).sort((a, b) =>
      a.ip.localeCompare(b.ip),
    );
    scanActiveRef.current = false;
    stopDiscovery();
    setDevices(finalDevices);
    setIsScanning(false);
    if (scanError) {
      setErrorMessage(scanError);
    } else {
      setProgress(100);
      setScanCompleted(true);
    }
    resolveScanRef.current?.({
      devices: finalDevices,
      errorMessage: scanError,
    });
    resolveScanRef.current = null;
  }, [stopDiscovery]);

  const stopScan = useCallback(() => {
    if (!scanActiveRef.current) return;
    scanActiveRef.current = false;
    stopDiscovery();
    deviceMapRef.current.clear();
    setDevices([]);
    setIsScanning(false);
    setProgress(0);
    setScanCompleted(false);
    setErrorMessage(null);
    resolveScanRef.current?.({
      devices: [],
      errorMessage: 'El escaneo de dispositivos fue cancelado.',
    });
    resolveScanRef.current = null;
  }, [stopDiscovery]);

  useEffect(
    () => () => {
      scanActiveRef.current = false;
      stopDiscovery();
      resolveScanRef.current?.({
        devices: [],
        errorMessage: 'El escaneo de dispositivos se interrumpio.',
      });
      resolveScanRef.current = null;
    },
    [stopDiscovery],
  );

  const startScan = useCallback((): Promise<WifiDeviceScanResult> => {
    if (scanActiveRef.current) {
      return Promise.resolve({
        devices: Array.from(deviceMapRef.current.values()),
        errorMessage: 'Ya hay un escaneo de dispositivos en curso.',
      });
    }

    scanActiveRef.current = true;
    setIsScanning(true);
    setScanCompleted(false);
    setErrorMessage(null);
    setProgress(0);
    setDevices([]);
    deviceMapRef.current.clear();

    return new Promise((resolve) => {
      resolveScanRef.current = resolve;
      const publishDevices = () => {
        if (scanActiveRef.current) {
          setDevices(Array.from(deviceMapRef.current.values()).sort((a, b) => a.ip.localeCompare(b.ip)));
        }
      };

      const normalizeName = (value: string | undefined, ip: string) => {
        const name = value
          ?.trim()
          .replace(/\._[^.]+\._(?:tcp|udp)\.local\.?$/i, '')
          .replace(/\.local\.?$/i, '')
          .trim();
        return name && name !== ip ? name : UNKNOWN_DEVICE_NAME;
      };

      const getAdvertisedName = (service: Service, ip: string) => {
        const txt = service.txt ?? {};
        const txtNameKeys = ['friendlyname', 'devicename', 'fn', 'name', 'model', 'md', 'product'];
        const txtName = txtNameKeys
          .map((key) => Object.entries(txt).find(([entryKey]) => entryKey.toLowerCase() === key)?.[1])
          .find((value): value is string => typeof value === 'string' && value.trim().length > 0);

        return normalizeName(
          txtName ?? service.name ?? service.host?.replace(/\.local\.?$/i, ''),
          ip,
        );
      };

      const addDevice = (ip: string, name: string | undefined, port?: number) => {
        const displayName = normalizeName(name, ip);
        const existing = deviceMapRef.current.get(ip);
        if (existing) {
          if (port !== undefined && !existing.ports.includes(port)) existing.ports.push(port);
          if (existing.name === UNKNOWN_DEVICE_NAME && displayName !== UNKNOWN_DEVICE_NAME) {
            existing.name = displayName;
          }
        } else {
          deviceMapRef.current.set(ip, {
            ip,
            name: displayName,
            ports: port === undefined ? [] : [port],
            isGateway: false,
          });
        }
        publishDevices();
      };

      void (async () => {
        try {
          const scannerModule = await import('react-native-lan-port-scanner');
          if (!scanActiveRef.current) return;

          const networkInfo = await scannerModule.default.getNetworkInfo();
          if (
            !networkInfo.ipAddress ||
            networkInfo.ipAddress === '0.0.0.0' ||
            !networkInfo.subnetMask ||
            networkInfo.subnetMask === '0.0.0.0'
          ) {
            throw new Error('Conectate a Wi-Fi para detectar dispositivos.');
          }

          let generatedRange;
          try {
            generatedRange = scannerModule.default.generateIPRange(networkInfo);
          } catch {
            throw new Error('Android no proporcionó una máscara de red válida para el escaneo.');
          }

          if (
            generatedRange.subnetConv === null ||
            generatedRange.subnetConv < 1 ||
            generatedRange.subnetConv > 32
          ) {
            throw new Error('No se pudo calcular el rango IPv4 de la red Wi-Fi.');
          }

          if (generatedRange.ipRange.length === 0) {
            throw new Error('No se encontraron direcciones disponibles para buscar equipos en esta red.');
          }

          if (generatedRange.ipRange.length > MAX_SCAN_TARGETS) {
            throw new Error('La red es demasiado amplia para analizarla desde el teléfono.');
          }

          try {
            const ZeroconfClass = (await import('react-native-zeroconf')).default;
            if (!scanActiveRef.current) return;
            const zeroconf = new ZeroconfClass();
            zeroconfRef.current = zeroconf;
            zeroconf.on('resolved', (service: Service) => {
              const ip = service.ipv4?.[0] ?? service.addresses.find((address) => address.includes('.'));
              if (!ip || !scanActiveRef.current) return;
              addDevice(ip, getAdvertisedName(service, ip), service.port);
            });
            for (const type of MDNS_SERVICE_TYPES) {
              zeroconf.scan({ type, protocol: 'tcp', domain: 'local.' });
            }
          } catch {
            // Port scanning still works when mDNS is unavailable.
          }

          const portScanner = scannerModule.default;
          cancelScanRef.current = portScanner.startScan(
            {
              networkInfo,
              ports: DEVICE_SCAN_PORTS,
              timeout: 500,
              threads: 64,
            },
            (totalHosts, hostsScanned) => {
              if (!scanActiveRef.current) return;
              setProgress(totalHosts > 0 ? Math.min(95, Math.round((hostsScanned / totalHosts) * 95)) : 0);
            },
            (result) => {
              if (result) addDevice(result.ip, undefined, result.port);
            },
            (results) => {
              if (!scanActiveRef.current) return;
              results.forEach((result) => addDevice(result.ip, undefined, result.port));
              setProgress(95);
              finishTimerRef.current = setTimeout(() => {
                finishTimerRef.current = null;
                finishScan();
              }, 5000);
            },
          );
        } catch (error) {
          if (!scanActiveRef.current) return;
          finishScan(
            error instanceof Error ? error.message : 'No se pudo buscar dispositivos en la red.',
          );
        }
      })();
    });
  }, [finishScan]);
  return {
    devices,
    isScanning,
    progress,
    scanCompleted,
    errorMessage,
    startScan,
    stopScan,
  } as const;
}
