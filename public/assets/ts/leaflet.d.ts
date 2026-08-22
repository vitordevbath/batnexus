/**
 * Minimal ambient declarations for the subset of the Leaflet.js API
 * used by tracking.ts. Leaflet is loaded globally via CDN (no npm/
 * @types), so this hand-written declaration file keeps strict mode
 * and "zero any" honest instead of casting L to `any`.
 */
declare namespace L {
    type LatLngTuple = [number, number];

    interface MapOptions {
        center?: LatLngTuple;
        zoom?: number;
    }

    interface LeafletMap {
        setView(center: LatLngTuple, zoom: number): LeafletMap;
        remove(): void;
    }

    interface TileLayer {
        addTo(map: LeafletMap): TileLayer;
    }

    interface Marker {
        addTo(map: LeafletMap): Marker;
        setLatLng(latlng: LatLngTuple): Marker;
        bindPopup(content: string): Marker;
        setPopupContent(content: string): Marker;
        bindTooltip(content: string, options?: Record<string, unknown>): Marker;
        setTooltipContent(content: string): Marker;
    }

    interface Polyline {
        addTo(map: LeafletMap): Polyline;
        setLatLngs(latlngs: LatLngTuple[]): Polyline;
    }

    interface DivIcon {}

    interface DivIconOptions {
        className?: string;
        html?: string;
        iconSize?: [number, number];
        iconAnchor?: [number, number];
    }

    function map(elementId: string, options?: MapOptions): LeafletMap;
    function tileLayer(urlTemplate: string, options?: Record<string, unknown>): TileLayer;
    function marker(latlng: LatLngTuple, options?: Record<string, unknown>): Marker;
    function polyline(latlngs: LatLngTuple[], options?: Record<string, unknown>): Polyline;
    function divIcon(options: DivIconOptions): DivIcon;
}
