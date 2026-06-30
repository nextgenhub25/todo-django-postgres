import { useEffect, useState } from 'react'

export default function useDebounce(value: string, delay: number) {
    const [debouncedValue, setDebouncedValue] = useState(value);

    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedValue(value);
        }, delay);

        return () => clearTimeout(timer); // ✅ cleanup + this is what triggers the update
    }, [value, delay]);

    return debouncedValue; // ✅ must return the value!
}