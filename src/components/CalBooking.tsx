import { useEffect, useRef } from "react";

interface CalBookingProps {
  /** Path on cal.com, e.g. "leandro-campos-wisefunnel/15min". */
  calLink: string;
  name: string;
  email: string;
  notes: string;
  onBooked: () => void;
}

const EMBED_SRC = "https://app.cal.com/embed/embed.js";
const NAMESPACE = "broker-leads";

interface CalApi {
  (...args: unknown[]): void;
  q: unknown[];
  ns: Record<string, CalApi>;
  loaded?: boolean;
}

// Cal.com's official loader: queues calls until embed.js is ready.
function loadCal(): CalApi {
  const w = window as unknown as { Cal?: CalApi };
  if (w.Cal) return w.Cal;
  const push = (target: CalApi, args: unknown) => target.q.push(args);
  const cal = ((...args: unknown[]) => {
    if (!cal.loaded) {
      cal.ns = {};
      cal.q = cal.q || [];
      const script = document.createElement("script");
      script.src = EMBED_SRC;
      script.async = true;
      document.head.appendChild(script);
      cal.loaded = true;
    }
    if (args[0] === "init") {
      const namespace = args[1];
      const api = ((...a: unknown[]) => push(api, a)) as unknown as CalApi;
      api.q = [];
      if (typeof namespace === "string") {
        cal.ns[namespace] = cal.ns[namespace] || api;
        push(cal.ns[namespace], args);
        push(cal, ["initNamespace", namespace]);
      } else {
        push(cal, args);
      }
      return;
    }
    push(cal, args);
  }) as unknown as CalApi;
  cal.q = [];
  w.Cal = cal;
  return cal;
}

const CalBooking = ({ calLink, name, email, notes, onBooked }: CalBookingProps) => {
  const container = useRef<HTMLDivElement>(null);
  const onBookedRef = useRef(onBooked);
  onBookedRef.current = onBooked;

  useEffect(() => {
    const el = container.current;
    if (!el) return;
    // A fresh node per mount, so the calendar is never drawn twice in one container.
    const target = document.createElement("div");
    el.replaceChildren(target);

    const Cal = loadCal();
    Cal("init", NAMESPACE, { origin: "https://app.cal.com" });
    const cal = Cal.ns[NAMESPACE];
    cal("inline", {
      elementOrSelector: target,
      calLink,
      config: { name, email, notes, layout: "month_view", theme: "light" },
    });
    cal("ui", { theme: "light", hideEventTypeDetails: false, layout: "month_view" });

    const booked = () => onBookedRef.current();
    // Cal.com renamed this event; listen to both, the page counts it once.
    const events = ["bookingSuccessful", "bookingSuccessfulV2"];
    events.forEach((action) => cal("on", { action, callback: booked }));
    return () => {
      events.forEach((action) => cal("off", { action, callback: booked }));
      el.replaceChildren();
    };
  }, [calLink, name, email, notes]);

  return (
    <div className="relative min-h-[560px] w-full">
      {/* Sits behind the calendar and is covered once it has loaded. */}
      <p className="absolute inset-x-0 top-24 text-center text-muted-foreground">Loading available times...</p>
      <div ref={container} className="relative min-h-[560px] w-full" />
    </div>
  );
};

export default CalBooking;
