import { useState, useEffect } from 'react';

/**
 * Custom hook to debounce a value
 * @param {string} value - The value to debounce
 * @param {number} delay - The delay in milliseconds (default: 300)
 * @returns {string} The debounced value
 */
export const useDebounce = (value, delay = 300) => {
    const [debouncedValue, setDebouncedValue] = useState(value);
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedValue(value);
        }, delay);
        return () => clearTimeout(timer);
    }, [value, delay]);
    return debouncedValue;
};