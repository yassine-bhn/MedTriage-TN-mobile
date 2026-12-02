import { useEffect, useState } from 'react';
import NetInfo from '@react-native-community/netinfo';

export function useNetworkStatus(): { isOnline: boolean } {
  const [isOnline, setIsOnline] = useState<boolean>(true);

  useEffect(() => {
    let active = true;
    NetInfo.fetch()
      .then((state) => {
        if (active) {
          setIsOnline(state.isConnected !== false);
        }
      })
      .catch(() => undefined);
    const unsubscribe = NetInfo.addEventListener((state) => {
      if (active) {
        setIsOnline(state.isConnected !== false);
      }
    });
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  return { isOnline };
}
