import { useMemo, useEffect, useState } from "react";
import {
  Search,
  ShieldCheck,
  Truck,
  Star,
  Wrench,
  Gauge,
  Sparkles,
  Headphones,
  CreditCard,
  Package,
} from "lucide-react";
import { api } from "./lib/api";

// ---- Stat card (unchanged) ----
function Stat({ icon: Icon, label, value }) {
  return (
    <div className="flex items-center gap-3 p-4 rounded-lg bg-slate-900/40 border border-slate-700">
      <div className="p-2 rounded-md bg-indigo-600/20 border border-indigo-400/30">
        <Icon className="h-5 w-5 text-indigo-400" />
      </div>
      <div>
        <div className="text-sm text-slate-400">{label}</div>
        <div className="text-lg font-semibold text-white">{value}</div>
      </div>
    </div>
  );
}

// ---- Category card (unchanged) ----
function Category({ icon: Icon, title, desc }) {
  return (
    <div className="group rounded-xl border border-slate-700 bg-slate-900/40 hover:bg-slate-900/60 transition-colors p-5">
      <div className="flex items-center gap-3 mb-2">
        <div className="p-2 rounded-lg bg-indigo-600/20 border border-indigo-400/30">
          <Icon className="h-5 w-5 text-indigo-400" />
        </div>
        <h3 className="font-semibold text-white">{title}</h3>
      </div>
      <p className="text-sm text-slate-400">{desc}</p>
    </div>
  );
}

// ---- Product card: now image-based, no Add to Cart ----
function ProductCard({ imageSrc, title, price, badge }) {
  return (
    <div className="rounded-xl overflow-hidden border border-slate-700 bg-slate-900/40">
      {/* image area */}
      <div className="aspect-[4/3] bg-gradient-to-br from-slate-800 to-slate-700 flex items-center justify-center">
        {imageSrc ? (
          <img src={imageSrc} alt={title} className="object-cover w-full h-full" />
        ) : (
          <Wrench className="h-10 w-10 text-indigo-300" />
        )}
      </div>

      {/* info area */}
      <div className="p-4 space-y-2">
        <div className="flex items-center justify-between">
          <h4 className="font-semibold text-white">{title}</h4>
          {badge ? (
            <span className="text-[10px] uppercase tracking-wide px-2 py-1 rounded-md bg-indigo-600/20 text-indigo-300 border border-indigo-400/30">
              {badge}
            </span>
          ) : null}
        </div>

        {/* rating stars */}
        <div className="flex items-center gap-1 text-amber-400">
          {[...Array(4)].map((_, i) => (
            <Star key={i} className="h-4 w-4 fill-amber-400" />
          ))}
          <Star className="h-4 w-4" />
        </div>

        {/* price */}
        <div className="text-indigo-300 font-medium">${price}</div>
      </div>
    </div>
  );
}

// Simple hero carousel
function HeroCarousel({ images = [] }) {
  const [idx, setIdx] = useState(0);
  useEffect(() => {
    if (!images.length) return;
    const t = setInterval(() => setIdx((i) => (i + 1) % images.length), 4000);
    return () => clearInterval(t);
  }, [images.length]);
  const prev = () => setIdx((i) => (i - 1 + images.length) % images.length);
  const next = () => setIdx((i) => (i + 1) % images.length);
  return (
    <div className="relative aspect-square rounded-2xl border border-slate-700 bg-slate-900/40 overflow-hidden">
      {images.map((src, i) => (
        <img
          key={i}
          src={src}
          alt="slide"
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ${i === idx ? 'opacity-100' : 'opacity-0'}`}
        />
      ))}
      {images.length > 1 ? (
        <>
          <button onClick={prev} className="absolute left-2 top-1/2 -translate-y-1/2 rounded-md bg-black/40 hover:bg-black/60 px-2 py-1 text-xs">Prev</button>
          <button onClick={next} className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md bg-black/40 hover:bg-black/60 px-2 py-1 text-xs">Next</button>
          <div className="absolute bottom-2 inset-x-0 flex items-center justify-center gap-2">
            {images.map((_, i) => (
              <span key={i} className={`h-1.5 w-1.5 rounded-full ${i === idx ? 'bg-white' : 'bg-white/40'}`} />
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
}

// ---- Main page ----
export default function AiroShowcase() {
  // Example categories
  const categories = useMemo(
    () => [
      {
        icon: Wrench,
        title: "Engine & Tools",
        desc: "Performance kits, tools, and precision parts",
      },
      {
        icon: Gauge,
        title: "Gauges & Sensors",
        desc: "Accurate monitoring for optimal performance",
      },
      {
        icon: Sparkles,
        title: "Accessories",
        desc: "Covers, mats, styling and lighting add-ons",
      },
      {
        icon: Package,
        title: "OEM Replacements",
        desc: "Reliable original-quality spare parts",
      },
    ],
    []
  );

  // Dynamic products from backend
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [heroImages, setHeroImages] = useState([]);

  useEffect(() => {
    let isMounted = true;
    (async () => {
      try {
        setLoading(true);
        // Limit and select minimal fields for faster load
        const res = await api(
          "/api/parts?limit=6&select=name,price,images"
        );
        const list = res?.data || [];
        const mapped = list.map((p) => ({
          title: p.name,
          price: p.price,
          imageSrc: Array.isArray(p.images) && p.images[0]?.url ? p.images[0].url : "",
        }));
        if (isMounted) setProducts(mapped);
        // load hero images
        const hero = await api('/api/hero-images');
        const imgs = (hero?.data || []).filter(it => it?.url).map(it => it.url);
        if (isMounted) setHeroImages(imgs);
      } catch (e) {
        if (isMounted) setError(e.message || "Failed to load products");
      } finally {
        if (isMounted) setLoading(false);
      }
    })();
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <main className="min-h-screen w-full text-white bg-slate-950">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-slate-900 to-slate-800" />
        <div className="relative max-w-7xl mx-auto px-6 py-20">
          <div className="grid md:grid-cols-2 gap-10 items-center">
            <div>
              <div className="inline-flex items-center gap-2 text-xs tracking-wider uppercase text-indigo-300 border border-indigo-400/30 bg-indigo-600/10 rounded-full px-3 py-1 mb-4">
                <Sparkles className="h-4 w-4" /> New Season Collection
              </div>
              <h1 className="text-4xl md:text-5xl font-bold leading-tight">
                Premium AIRO Parts for Performance and Reliability
              </h1>
              <p className="mt-4 text-slate-300">
                Shop curated, high‑quality parts engineered for endurance. Fast
                delivery, secure checkout and dedicated support.
              </p>
              <div className="mt-6 flex flex-col sm:flex-row gap-3">
                <a
                  href="#catalog"
                  className="inline-flex items-center justify-center rounded-lg bg-indigo-600 hover:bg-indigo-500 px-5 py-3 text-sm font-medium"
                >
                  Browse Catalog
                </a>
                <a
                  href="#contact"
                  className="inline-flex items-center justify-center rounded-lg border border-slate-600 hover:border-slate-500 px-5 py-3 text-sm font-medium"
                >
                  Contact Sales
                </a>
                <a
                  href="/inquiry"
                  className="inline-flex items-center justify-center rounded-lg bg-emerald-600 hover:bg-emerald-500 px-5 py-3 text-sm font-medium"
                >
                  Auto Parts Inquiry
                </a>
              </div>
              {/* Stats */}
              <div className="mt-8 grid grid-cols-2 sm:grid-cols-3 gap-3">
                <Stat icon={ShieldCheck} label="Warranty" value="12 Months" />
                <Stat icon={Truck} label="Delivery" value="2‑5 Days" />
                <Stat icon={Star} label="Rating" value="4.7/5" />
              </div>
            </div>
            <div className="relative">
              <HeroCarousel
                images={
                  heroImages.length
                    ? heroImages
                    : [
                        'https://images.unsplash.com/photo-1542362567-b07e54358753?q=80&w=1600&auto=format&fit=crop',
                        'https://images.unsplash.com/photo-1517048676732-d65bc937f952?q=80&w=1600&auto=format&fit=crop',
                        'https://images.unsplash.com/photo-1525609004556-c46c7d6cf023?q=80&w=1600&auto=format&fit=crop',
                      ]
                }
              />
              <div className="absolute -bottom-4 -right-4 hidden md:block rounded-xl border border-indigo-400/30 bg-indigo-600/10 px-4 py-2 text-sm">
                Trusted by 25k+ customers
              </div>
            </div>
          </div>

      
        </div>
      </section>

      {/* Categories */}
      <section id="catalog" className="max-w-7xl mx-auto px-6 py-14">
        <div className="flex items-end justify-between mb-6">
          <h2 className="text-xl font-semibold">Shop by Category</h2>
        </div>
        <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-4">
          {categories.map((c) => (
            <Category
              key={c.title}
              icon={c.icon}
              title={c.title}
              desc={c.desc}
            />
          ))}
        </div>
      </section>

      

      {/* CTA */}
      <section className="bg-gradient-to-r from-indigo-700/30 to-purple-700/30 border-y border-slate-700">
        <div className="max-w-7xl mx-auto px-6 py-12 grid md:grid-cols-2 gap-8 items-center">
          <div>
            <h3 className="text-2xl font-semibold">
              Need help finding the right part?
            </h3>
            <p className="text-slate-300 mt-2">
              Our experts are available 7 days a week to guide you with
              compatibility and installation.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 md:justify-end">
            <a
              href="#contact"
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 px-4 py-2 text-sm font-medium"
            >
              <Headphones className="h-4 w-4" /> Chat with Support
            </a>
            <a
              href="#payments"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-600 hover:border-slate-500 px-4 py-2 text-sm font-medium"
            >
              <CreditCard className="h-4 w-4" /> Flexible Payments
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
