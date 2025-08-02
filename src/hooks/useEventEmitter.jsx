import { useEffect } from 'react';
import { emitter } from './emitter';

export const useEventEmitter = events => {
  useEffect(() => {
    Object.entries(events).forEach(([event, callback]) => {
      emitter.on(event, callback);
    });

    return () => {
      Object.entries(events).forEach(([event, callback]) => {
        emitter.off(event, callback);
      });
    };
  }, [events]);
};
