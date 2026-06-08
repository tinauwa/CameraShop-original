import { useRef, useCallback, useEffect } from 'react';

/**
 * Hold a button to repeat an action rapidly after a short delay.
 * Single click still fires once via onClick.
 * Callback may return false to stop repeating (e.g. max stock reached).
 */
export function useHoldRepeat(callback, { disabled = false, delay = 350, interval = 65 } = {}) {
    const callbackRef = useRef(callback);
    const delayTimerRef = useRef(null);
    const intervalTimerRef = useRef(null);
    const suppressClickRef = useRef(false);

    callbackRef.current = callback;

    const clearTimers = useCallback(() => {
        if (delayTimerRef.current) {
            clearTimeout(delayTimerRef.current);
            delayTimerRef.current = null;
        }
        if (intervalTimerRef.current) {
            clearInterval(intervalTimerRef.current);
            intervalTimerRef.current = null;
        }
    }, []);

    const stop = useCallback(() => {
        const wasRepeating = !!intervalTimerRef.current;
        clearTimers();
        if (wasRepeating) {
            suppressClickRef.current = true;
        }
    }, [clearTimers]);

    const tick = useCallback(() => {
        const result = callbackRef.current(true);
        if (result === false) {
            stop();
        }
    }, [stop]);

    const startHold = useCallback((e) => {
        if (disabled) return;
        if (e?.button !== undefined && e.button !== 0) return;

        clearTimers();

        delayTimerRef.current = setTimeout(() => {
            tick();
            intervalTimerRef.current = setInterval(tick, interval);
        }, delay);
    }, [disabled, delay, interval, clearTimers, tick]);

    const handleClick = useCallback((e) => {
        if (suppressClickRef.current) {
            suppressClickRef.current = false;
            e?.preventDefault();
            return;
        }
        if (disabled) return;
        callbackRef.current(false);
    }, [disabled]);

    useEffect(() => () => clearTimers(), [clearTimers]);

    return {
        onMouseDown: startHold,
        onMouseUp: stop,
        onMouseLeave: stop,
        onTouchStart: startHold,
        onTouchEnd: stop,
        onTouchCancel: stop,
        onClick: handleClick,
    };
}
