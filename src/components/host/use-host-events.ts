"use client";

import { useEffect, useState } from "react";
import { getHostEvents, type HostEvent } from "@/lib/host-events";

export function useHostEvents() {
  const [events, setEvents] = useState<HostEvent[]>([]);

  useEffect(() => {
    const refreshEvents = () => {
      setEvents(getHostEvents());
    };

    refreshEvents();
    window.addEventListener("storage", refreshEvents);
    window.addEventListener("chefhosts:host-events", refreshEvents);

    return () => {
      window.removeEventListener("storage", refreshEvents);
      window.removeEventListener("chefhosts:host-events", refreshEvents);
    };
  }, []);

  return events;
}
