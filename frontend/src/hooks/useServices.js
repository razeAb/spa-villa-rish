import { useEffect, useState } from "react";
import { api } from "../api/client";

// Packages edited before Arabic/Russian existed have no translations.ar/.ru.
// Fill each missing field from English so every `svc.translations?.[locale]`
// lookup in the site shows English instead of jumping to the Hebrew base title.
const withLocaleFallback = (svc) => {
  const translations = svc?.translations || {};
  const en = translations.en || {};
  const filled = { ...translations };
  for (const code of ["ar", "ru"]) {
    const own = translations[code] || {};
    filled[code] = {
      title: own.title || en.title || "",
      description: own.description || en.description || "",
      typeLabel: own.typeLabel || en.typeLabel || "",
      priceDisplay: own.priceDisplay || en.priceDisplay || "",
    };
  }
  return { ...svc, translations: filled };
};

let cachedServices = null;
let inflightRequest = null;

export const useServices = () => {
  const [services, setServices] = useState(cachedServices || []);
  const [loading, setLoading] = useState(!cachedServices);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    if (!cachedServices) {
      setLoading(true);
    }
    const request = inflightRequest || api.listServices();
    inflightRequest = request;
    request
      .then((data) => {
        cachedServices = Array.isArray(data) ? data.map(withLocaleFallback) : [];
        if (alive) setServices(cachedServices);
      })
      .catch((err) => {
        if (alive) setError(err?.payload?.error || err.message || "Failed to load services");
      })
      .finally(() => {
        if (alive) setLoading(false);
        if (inflightRequest === request) {
          inflightRequest = null;
        }
      });
    return () => {
      alive = false;
    };
  }, []);

  return { services, loading, error };
};
