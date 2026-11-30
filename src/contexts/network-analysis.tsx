import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type PropsWithChildren,
} from 'react';
import { useWifiDevicesScanner, type WifiDeviceScanResult } from '@/lib/useWifiDevicesScanner';
import type { WifiChannelCache } from '@/services/backend';
import { useAuthSession } from '@/services/auth-session';

type NetworkAnalysisContextValue = {
  isAnalysisRunning: boolean;
  completedAnalysisCount: number;
  lastAnalysisSucceeded: boolean | null;
  devices: ReturnType<typeof useWifiDevicesScanner>['devices'];
  isDeviceScanRunning: boolean;
  deviceScanProgress: number;
  deviceScanCompleted: boolean;
  deviceScanError: string | null;
  deviceSaveMessage: string | null;
  setDeviceSaveMessage: (message: string | null) => void;
  latestWifiChannelCache: WifiChannelCache | null;
  setLatestWifiChannelCache: (cache: WifiChannelCache) => void;
  beginAnalysis: () => boolean;
  completeAnalysis: (succeeded: boolean) => void;
  cancelAnalysis: () => void;
  startDeviceScan: () => Promise<WifiDeviceScanResult>;
  stopDeviceScan: () => void;
};

const NetworkAnalysisContext =
  createContext<NetworkAnalysisContextValue | null>(null);

export function NetworkAnalysisProvider({ children }: PropsWithChildren) {
  const authSession = useAuthSession();
  const providerKey = `${authSession.ready}:${authSession.authenticated}`;

  return (
    <NetworkAnalysisStateProvider key={providerKey}>
      {children}
    </NetworkAnalysisStateProvider>
  );
}

function NetworkAnalysisStateProvider({ children }: PropsWithChildren) {
  const [isAnalysisRunning, setIsAnalysisRunning] = useState(false);
  const [completedAnalysisCount, setCompletedAnalysisCount] = useState(0);
  const [lastAnalysisSucceeded, setLastAnalysisSucceeded] = useState<boolean | null>(
    null,
  );
  const analysisRunningRef = useRef(false);
  const {
    devices,
    isScanning: isDeviceScanRunning,
    progress: deviceScanProgress,
    scanCompleted: deviceScanCompleted,
    errorMessage: deviceScanError,
    startScan: startLocalDeviceScan,
    stopScan: stopLocalDeviceScan,
  } = useWifiDevicesScanner();
  const [deviceSaveMessage, setDeviceSaveMessage] = useState<string | null>(null);
  const [latestWifiChannelCache, setLatestWifiChannelCacheState] =
    useState<WifiChannelCache | null>(null);

  const setLatestWifiChannelCache = useCallback((cache: WifiChannelCache) => {
    setLatestWifiChannelCacheState(cache);
  }, []);

  const startDeviceScan = useCallback(() => {
    setDeviceSaveMessage(null);
    return startLocalDeviceScan();
  }, [startLocalDeviceScan]);
  const stopDeviceScan = useCallback(() => {
    stopLocalDeviceScan();
  }, [stopLocalDeviceScan]);
  const beginAnalysis = useCallback(() => {
    if (analysisRunningRef.current) return false;

    analysisRunningRef.current = true;
    setIsAnalysisRunning(true);
    return true;
  }, []);

  const completeAnalysis = useCallback((succeeded: boolean) => {
    analysisRunningRef.current = false;
    setIsAnalysisRunning(false);
    setLastAnalysisSucceeded(succeeded);
    setCompletedAnalysisCount((count) => count + 1);
  }, []);

  const cancelAnalysis = useCallback(() => {
    analysisRunningRef.current = false;
    setIsAnalysisRunning(false);
    setLastAnalysisSucceeded(null);
  }, []);

  const value = useMemo(
    () => ({
      isAnalysisRunning,
      completedAnalysisCount,
      lastAnalysisSucceeded,
      devices,
      isDeviceScanRunning,
      deviceScanProgress,
      deviceScanCompleted,
      deviceScanError,
      deviceSaveMessage,
      setDeviceSaveMessage,
      latestWifiChannelCache,
      setLatestWifiChannelCache,
      beginAnalysis,
      completeAnalysis,
      cancelAnalysis,
      startDeviceScan,
      stopDeviceScan,
    }),
    [
      isAnalysisRunning,
      completedAnalysisCount,
      lastAnalysisSucceeded,
      devices,
      isDeviceScanRunning,
      deviceScanProgress,
      deviceScanCompleted,
      deviceScanError,
      deviceSaveMessage,
      setDeviceSaveMessage,
      latestWifiChannelCache,
      setLatestWifiChannelCache,
      beginAnalysis,
      completeAnalysis,
      cancelAnalysis,
      startDeviceScan,
      stopDeviceScan,
    ],
  );

  return (
    <NetworkAnalysisContext.Provider value={value}>
      {children}
    </NetworkAnalysisContext.Provider>
  );
}

export function useNetworkAnalysis() {
  const context = useContext(NetworkAnalysisContext);
  if (!context) {
    throw new Error(
      'useNetworkAnalysis debe usarse dentro de NetworkAnalysisProvider.',
    );
  }
  return context;
}
