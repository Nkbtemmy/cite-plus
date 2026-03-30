import { useEffect, useRef } from 'preact/hooks';

const MAP_SCRIPT_ID = 'google-maps-main';
const API_KEY = 'AIzaSyAziKPZFy9pWZHuYuQ5uYD7sDXCEJc5yec';
const DEFAULT_CENTER = { lat: -1.93966, lng: 30.05567 };

function loadMapsApi() {
    return new Promise((resolve) => {
        if (window.google?.maps) {
            resolve();
            return;
        }
        if (document.getElementById(MAP_SCRIPT_ID)) {
            // Script is already loading — wait for it
            const interval = setInterval(() => {
                if (window.google?.maps) {
                    clearInterval(interval);
                    resolve();
                }
            }, 50);
            return;
        }
        const script = document.createElement('script');
        script.id = MAP_SCRIPT_ID;
        script.async = true;
        script.src = `https://maps.googleapis.com/maps/api/js?key=${API_KEY}&loading=async`;
        script.onload = resolve;
        document.head.appendChild(script);
    });
}

export function MapCite() {
    const containerRef = useRef(null);

    useEffect(() => {
        let map;
        loadMapsApi().then(() => {
            if (!containerRef.current) return;
            map = new window.google.maps.Map(containerRef.current, {
                zoom: 14,
                center: DEFAULT_CENTER,
            });
            new window.google.maps.Marker({
                position: DEFAULT_CENTER,
                map,
                title: 'Current location',
            });
        });
    }, []);

    return <div ref={containerRef} style={{ width: '100%', height: '400px' }} />;
}

export default MapCite;
