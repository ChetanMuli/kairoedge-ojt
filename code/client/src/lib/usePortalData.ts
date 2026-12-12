import { useEffect, useState } from "react";
import {
  FALLBACK_BATCHES,
  FALLBACK_DOMAINS,
  FALLBACK_FEE_PLANS,
  FALLBACK_SETTINGS
} from "../data/fallbackData";
import { apiFetch } from "../lib/api";
import type { FeePlan, OjtBatch, OjtDomain, SiteSettings } from "../types";

export function usePortalData() {
  const [settings, setSettings] = useState<SiteSettings>(FALLBACK_SETTINGS);
  const [domains, setDomains] = useState<OjtDomain[]>(FALLBACK_DOMAINS);
  const [feePlans, setFeePlans] = useState<FeePlan[]>(FALLBACK_FEE_PLANS);
  const [batches, setBatches] = useState<OjtBatch[]>(FALLBACK_BATCHES);

  useEffect(() => {
    apiFetch<{
      settings: SiteSettings;
      domains: OjtDomain[];
      feePlans: FeePlan[];
      batches: OjtBatch[];
    }>("/api/public/bootstrap")
      .then((data) => {
        if (data.settings && Object.keys(data.settings).length > 0) setSettings(data.settings);
        if (data.domains?.length) setDomains(data.domains);
        if (data.feePlans?.length) setFeePlans(data.feePlans);
        if (data.batches?.length) setBatches(data.batches);
      })
      .catch(() => {
        // Fallback already populated
      });
  }, []);

  return { settings, domains, feePlans, batches };
}
