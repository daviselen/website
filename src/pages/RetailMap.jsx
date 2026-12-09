import { useEffect, useRef, useState } from "react";
import mapboxgl from "mapbox-gl";
import MapboxGeocoder from "@mapbox/mapbox-gl-geocoder";
import "mapbox-gl/dist/mapbox-gl.css";
import "@mapbox/mapbox-gl-geocoder/dist/mapbox-gl-geocoder.css";
import styles from "./RetailMap.module.css";
import { Checkbox } from "../design-system/components/CheckBox";
import posthog, { isPostHogConfigured } from "../lib/posthog.js";

const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_TOKEN;

const MAP_STYLE = "mapbox://styles/jrcorey/cm01hdg0k00aq01rb8o9l6tyx";

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function circleIcon(color, size = 64) {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, size / 2 - 1, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  return ctx.getImageData(0, 0, size, size);
}

// Assets live under public/. Place the label/number SVGs here.
const ASSETS = "/images/map/";

// Company property key carries a leading U+FEFF BOM in the tileset — kept
// exactly as in the source data or the `match` expressions never hit.
const COMPANY_KEY = "﻿Company";

// Vector sources, added once on map load.
const SOURCES = [
  { id: "custom-tileset", url: "mapbox://jrcorey.0axit608" },
  { id: "custom-tileset-2", url: "mapbox://jrcorey.aj270hag" },
];

// Icon layers, in add order = bottom-to-top stacking (unchanged from source).
const LAYERS = [
  { id: "mcd-icon-layer", source: "custom-tileset", sourceLayer: "DE_Clients-For-Map_2025-757r4i", company: "McDonald's", marker: "McD-Marker", fallback: "#ffbc0d", size: 1, overlap: false },
  { id: "bb-icon-layer", source: "custom-tileset", sourceLayer: "DE_Clients-For-Map_2025-757r4i", company: "Best Buy", marker: "BB-Marker", fallback: "#4976e6", size: 1, overlap: false },
  { id: "sf-icon-layer", source: "custom-tileset", sourceLayer: "DE_Clients-For-Map_2025-757r4i", company: "Smart & Final", marker: "SF-Marker-1", fallback: "#c8102e", size: 0.8, overlap: false },
  { id: "toyota-icon-layer", source: "custom-tileset", sourceLayer: "DE_Clients-For-Map_2025-757r4i", company: "Toyota", marker: "Toyota-Marker", fallback: "#FFFFFF", size: 1.2, overlap: false },
  { id: "DE-icon-layer", source: "custom-tileset-2", sourceLayer: "DE-Agency-Locations-0719o7", company: "Davis Elen", marker: "DE-Marker", fallback: "#a4de02", size: 1, overlap: true },
];

// Header toggles, in display order. `layer` maps each checkbox to its layer.
const TOGGLES = [
  { id: "toy", layer: "toyota-icon-layer", label: "toyota-label.svg", labelAlt: "Toyota", number: "Toyota-Number.svg", numberAlt: "76 locations", active: true },
  { id: "mcd", layer: "mcd-icon-layer", label: "mcdonalds-label.svg", labelAlt: "McDonald’s", number: "McD-Number.svg", numberAlt: "2,654 locations", active: true },
  { id: "bb", layer: "bb-icon-layer", label: "best-buy-label.svg", labelAlt: "BestBuy", number: "BestBuy-Number.svg", numberAlt: "1,056 locations", active: true },
  { id: "sf", layer: "sf-icon-layer", label: "smart-and-final-label.svg", labelAlt: "Smart & Final", number: "SF-Number.svg", numberAlt: "254 locations", active: true },
  { id: "de", layer: "DE-icon-layer", label: "de-logo-no-stroke.svg", labelAlt: "Davis Elen", number: "DE-Number.svg", numberAlt: "5 locations", active: true },
];

// Zoom preset buttons.
const ZOOMS = [
  { id: "zoom_us", label: "United States", bounds: [[-125.244141, 24.994541], [-66.665039, 49.525457]] },
  { id: "zoom_socal", label: "Southern California", bounds: [[-117.4945, 34.3934], [-119.289, 33.5937]] },
  { id: "zoom_pnw", label: "Pacific Northwest", bounds: [[-127.199836, 40.865497], [-106.63343, 49.104219]] },
  { id: "zoom_ne", label: "Northeast", bounds: [[-83.699341, 39.122103], [-63.132935, 47.591839]] },
  { id: "zoom_midwest", label: "Mid-West", bounds: [[-104.351149, 33.937557], [-83.784742, 43.05575]] },
];

// `className` is the page gutter, not part of the map: the /about/retail-presence-map
// route renders this at full width and wants the default `mx-8`, while the
// About-page overlay already sits inside its own width-capped panel and passes
// "" so the gutter isn't applied twice.
export default function RetailMap({ className = "mx-2 lg:mx-8" }) {
    const containerRef = useRef(null);
    const mapRef = useRef(null);
    const [toggles, setToggles] = useState(TOGGLES);
  
    useEffect(() => {
      // 1. Guard missing token
      if (!MAPBOX_TOKEN) return;

      // 2. Guard StrictMode double initialization
      if (mapRef.current || !containerRef.current) return;

      mapboxgl.accessToken = MAPBOX_TOKEN;
  
      const bounds = new mapboxgl.LngLatBounds(
        new mapboxgl.LngLat(-125.244141, 24.994541),
        new mapboxgl.LngLat(-66.665039, 49.525457)
      );
  
      const map = new mapboxgl.Map({
        container: containerRef.current,
        accessToken: MAPBOX_TOKEN,
        style: MAP_STYLE,
        pitch: 0,
        bounds,
      });
      mapRef.current = map;
  
      const popup = new mapboxgl.Popup({
        offset: 15,
        anchor: "bottom",
        closeButton: false,
        closeOnClick: false,
      });
  
      map.scrollZoom.disable();
      map.once("moveend", () => map.scrollZoom.enable());
  
      map.addControl(new mapboxgl.NavigationControl({ visualizePitch: true }), "top-right");
      const geocoder = new MapboxGeocoder({ accessToken: MAPBOX_TOKEN, mapboxgl });
      map.addControl(geocoder, "top-left");
  
      map.on("styleimagemissing", (e) => {
        if (map.hasImage(e.id)) return;
        const layer = LAYERS.find((l) => l.marker === e.id || l.fallback === e.id);
        if (!layer) return;
        map.addImage(e.id, circleIcon(layer.fallback));
      });

      map.on("load", () => {
        SOURCES.forEach((s) => map.addSource(s.id, { type: "vector", url: s.url }));

        LAYERS.forEach((l) => {
          map.addLayer({
            id: l.id,
            type: "symbol",
            source: l.source,
            "source-layer": l.sourceLayer,
            filter: ["==", ["get", COMPANY_KEY], l.company],
            layout: {
              "icon-image": l.marker,
              "icon-size": l.size,
              "icon-allow-overlap": l.overlap,
            },
          });

          map.on("mousemove", l.id, (e) => {
            // Guard missing features array or empty feature selection
            if (!e.features?.length) return;
            const feature = e.features[0];

            // Guard missing geometry or coordinates
            if (!feature?.geometry?.coordinates) return;

            map.getCanvas().style.cursor = "crosshair";
            const coordinates = feature.geometry.coordinates.slice();
            const props = feature.properties || {};
            const companyName = escapeHtml(props[COMPANY_KEY]);
            const address = escapeHtml(props["Address"]);

            while (Math.abs(e.lngLat.lng - coordinates[0]) > 180) {
              coordinates[0] += e.lngLat.lng > coordinates[0] ? 360 : -360;
            }

            popup
              .setLngLat(coordinates)
              .setHTML(
                `<h3 style="font-size: 16px; line-height: 1; color: #fff; margin-top: 0.5em; margin-bottom: 0.5em;">${companyName}</h3>` +
                `<p style="font-size: 11px; line-height: 1.272727; margin-top: 0; margin-bottom: 1em;">${address}</p>`
              )
              .addTo(map);
          });
  
          map.on("mouseleave", l.id, () => {
            map.getCanvas().style.cursor = "";
            popup.remove();
          });
        });
      });
  
      const startBounds = [
        [-118.61422051240453, 33.60833296991132],
        [-117.49723469884276, 34.13001846734977],
      ];
      let flyTimer = null;
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              flyTimer = setTimeout(() => {
                if (mapRef.current) {
                  map.fitBounds(startBounds, { maxZoom: 9.853842673270805, duration: 5000, speed: 0.5 });
                }
              }, 2000);
              observer.disconnect();
            }
          });
        },
        { threshold: 0.5 }
      );
      
      if (containerRef.current) {
        observer.observe(containerRef.current);
      }

      return () => {
        observer.disconnect();
        if (flyTimer) clearTimeout(flyTimer);
        popup.remove();
        
        // Cleanup map instance completely
        map.remove();
        mapRef.current = null;

        // Clear DOM container to prevent StrictMode leftovers
        if (containerRef.current) {
          containerRef.current.innerHTML = "";
        }
      };
    }, []);
  
    const toggleLayer = (layerId, targetLayerKey, visible) => {
      const map = mapRef.current;
      if (map && map.getLayer(targetLayerKey)) {
        map.setLayoutProperty(targetLayerKey, "visibility", visible ? "visible" : "none");
      }
      if (isPostHogConfigured) {
        posthog.capture("retail_map_layer_toggled", {
          layer_id: layerId,
          visible,
        });
      }
  
      setToggles((prevToggles) =>
        prevToggles.map((t) =>
          t.id === layerId ? { ...t, active: visible } : t
        )
      );
    };
  
    const zoomTo = (bounds, presetId) => {
      if (mapRef.current) mapRef.current.fitBounds(bounds);
      if (isPostHogConfigured) {
        posthog.capture("retail_map_zoom_selected", {
          preset_id: presetId,
        });
      }
    };

    if (!MAPBOX_TOKEN) {
      return (
        /* bg-red-50/border-red-200/text-red-700 never resolved: the
           project's `red` Tailwind token is a single flat color
           (#E85746, tailwind.config.js), which replaces the default
           red-50..900 shade scale entirely rather than adding to it — so
           this error box was rendering with none of its intended color.
           Same hex values as Tailwind's default red-50/200/700, as
           arbitrary literals so they don't depend on that scale. */
        <div className="mx-2 rounded-md border border-[#c83726] bg-[#7f1005] p-6 text-[#fff2f0] lg:mx-8">
          <h3 className="mb-1 text-lg font-semibold">Map Configuration Error</h3>
          <p className="text-sm">
            Mapbox token is missing. Please configure <code>VITE_MAPBOX_TOKEN</code> in your environment variables.
          </p>
        </div>
      );
    }

    return (
      <div className={`${styles['map-container']} ${className}`}>
        <div id="menu" className={`${styles.menu} rounded-r-md`}>
          {toggles.map((t) => (
            <div key={t.id} className={`${styles['menu-item']} ${styles[t.id]}`}>
              <Checkbox
                checked={t.active}
                onChange={(e) => {
                  const checked = typeof e === "boolean" ? e : e.target.checked;
                  toggleLayer(t.id, t.layer, checked);
                }}
                label={
                  <div className={`${styles['toggle-label']}`}>
                    <img className={styles.company} src={ASSETS + t.label} alt={t.labelAlt} />
                    <span className={styles.locations}>{t.numberAlt}</span>
                  </div>
                }
              />
            </div>
          ))}
        </div>
  
        <div className={`${styles['map-wrap']} overflow-hidden rounded-l-md`}>
          <div id="map" className={`${styles.map}`} ref={containerRef} />
          <div id="zoom" className={styles.zoom}>
            {ZOOMS.map((z) => (
              <button key={z.id} id={z.id} onClick={() => zoomTo(z.bounds, z.id)}>
                {z.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }