"use client";

import { Instagram, Star, Mail, MapPin, Phone, ChevronRight } from "lucide-react";
import { useState, useEffect } from "react";
import Link from "next/link";

const FALLBACK_CATEGORIES = [
  "Electronics",
  "Accessories",
  "Home & Garden",
  "Sports & Outdoors",
  "Beauty & Personal Care",
  "Clothing",
];

const Footer = () => {
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [hasRated, setHasRated] = useState(false);

  const [categories, setCategories] = useState<Array<any> | null>(null);
  const [loadingCats, setLoadingCats] = useState(true);

  useEffect(() => {
    let mounted = true;

    const fetchCategories = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/categories");
        if (!res.ok) throw new Error(`Status ${res.status}`);

        const data = await res.json();

        // backend returns array of objects { _id, name, ... } or array of strings
        if (!mounted) return;
        if (Array.isArray(data) && data.length > 0) {
          setCategories(
            data.map((it: any) =>
              typeof it === "string" ? it : it.name ? { id: it._id || it.id, name: it.name } : String(it)
            )
          );
        } else {
          // empty or unexpected shape -> fallback to names
          setCategories(FALLBACK_CATEGORIES);
        }
      } catch (err) {
        console.error("Failed to fetch categories (footer):", err);
        if (!mounted) return;
        setCategories(FALLBACK_CATEGORIES);
      } finally {
        if (!mounted) return;
        setLoadingCats(false);
      }
    };

    fetchCategories();

    return () => {
      mounted = false;
    };
  }, []);

  const handleRating = (value: number) => {
    setRating(value);
    setHasRated(true);
  };

  // Helper to normalize a category entry to { key, label }
  const normalize = (cat: any, index: number) => {
    if (!cat && typeof cat !== "string") return { key: `cat-${index}`, label: String(cat) };
    if (typeof cat === "string") return { key: `cat-${cat}-${index}`, label: cat };
    if (typeof cat === "object") {
      // cat could be { id/_id, name } or already { name }
      const id = cat.id || cat._id || cat._id?.toString() || cat.slug || index;
      const label = cat.name || cat.label || String(cat);
      return { key: `cat-${id}-${index}`, label, id };
    }
    return { key: `cat-${index}`, label: String(cat) };
  };

  return (
    <footer className="bg-footer text-footer-foreground border-t border-border">
      <div className="container mx-auto px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12">
          {/* Brand + Rating */}
          <div className="lg:col-span-2 space-y-6">
            <div>
              <h2 className="text-2xl font-bold tracking-tight">REE</h2>
              <p className="mt-3 text-muted-foreground text-sm leading-relaxed">
                Curating quality products for the modern lifestyle. Exceptional craftsmanship & timeless design.
              </p>
            </div>

            {/* Rating Box */}
            <div className="p-5 bg-card rounded-xl border border-border">
              <p className="text-sm font-medium mb-3">
                {hasRated ? "Thanks for rating us!" : "Rate your experience"}
              </p>

              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    onClick={() => handleRating(star)}
                    onMouseEnter={() => setHoveredRating(star)}
                    onMouseLeave={() => setHoveredRating(0)}
                    className="transition-transform hover:scale-110"
                  >
                    <Star
                      size={28}
                      className={
                        star <= (hoveredRating || rating)
                          ? "fill-accent-gold text-accent-gold"
                          : "text-muted-foreground/40"
                      }
                    />
                  </button>
                ))}
              </div>

              {hasRated && (
                <p className="text-xs text-muted-foreground mt-2">
                  You rated us {rating} star{rating !== 1 ? "s" : ""}
                </p>
              )}
            </div>

            {/* Social */}
            <div className="flex gap-4">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center gap-2 px-4 py-2.5 bg-card border border-border rounded-lg hover:border-primary transition-all"
              >
                <Instagram size={20} className="group-hover:text-primary" />
                <span className="text-sm font-medium">Follow us</span>
              </a>
            </div>
          </div>

          {/* Categories */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold uppercase tracking-wider">Categories</h3>

            <ul className="space-y-3">
              {loadingCats && (
                <>
                  {[1, 2, 3, 4].map((i) => (
                    <li key={`skeleton-${i}`} className="h-4 w-32 bg-muted animate-pulse rounded"></li>
                  ))}
                </>
              )}

              {!loadingCats &&
                (categories ?? FALLBACK_CATEGORIES).map((cat, idx) => {
                  const n = normalize(cat, idx);
                  // Use the category label in query param (this matches your products page)
                  const href = `/products?category=${encodeURIComponent(n.label)}`;

                  return (
                    <li key={n.key}>
                      <Link
                        href={href}
                        className="group flex items-center text-sm text-muted-foreground hover:text-foreground"
                      >
                        <ChevronRight
                          size={14}
                          className="mr-1 opacity-0 -ml-4 group-hover:opacity-100 group-hover:ml-0 transition-all"
                        />
                        {n.label}
                      </Link>
                    </li>
                  );
                })}
            </ul>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold uppercase tracking-wider">Quick Links</h3>
            <ul className="space-y-3">
              <li>
                <Link href="/products" className="group flex items-center text-sm text-muted-foreground hover:text-foreground">
                  <ChevronRight size={14} className="mr-1 opacity-0 -ml-4 group-hover:opacity-100 group-hover:ml-0 transition-all" />
                  Shop All
                </Link>
              </li>

              <li>
                <Link href="/products?sale=true" className="group flex items-center text-sm text-muted-foreground hover:text-foreground">
                  <ChevronRight size={14} className="mr-1 opacity-0 -ml-4 group-hover:opacity-100 group-hover:ml-0 transition-all" />
                  Sale
                </Link>
              </li>
            
            </ul>
          </div>

          {/* Support */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold uppercase tracking-wider">Support</h3>
            <ul className="space-y-3">
              <li>
                <Link href="/about" className="group flex items-center text-sm text-muted-foreground hover:text-foreground">
                  <ChevronRight size={14} className="mr-1 opacity-0 -ml-4 group-hover:opacity-100 group-hover:ml-0 transition-all" />
                  Contact Us
                </Link>
              </li>
              <li>
                <Link href="/faqs" className="group flex items-center text-sm text-muted-foreground hover:text-foreground">
                  <ChevronRight size={14} className="mr-1 opacity-0 -ml-4 group-hover:opacity-100 group-hover:ml-0 transition-all" />
                  FAQs
                </Link>
              </li>
              <li>
                <Link href="/orders" className="group flex items-center text-sm text-muted-foreground hover:text-foreground">
                  <ChevronRight size={14} className="mr-1 opacity-0 -ml-4 group-hover:opacity-100 group-hover:ml-0 transition-all" />
                  Shipping & Returns
                </Link>
              </li>
              <li>
                <Link href="/orders" className="group flex items-center text-sm text-muted-foreground hover:text-foreground">
                  <ChevronRight size={14} className="mr-1 opacity-0 -ml-4 group-hover:opacity-100 group-hover:ml-0 transition-all" />
                  Track Order
                </Link>
              </li>
              <li>
                <Link href="/size-guide" className="group flex items-center text-sm text-muted-foreground hover:text-foreground">
                  <ChevronRight size={14} className="mr-1 opacity-0 -ml-4 group-hover:opacity-100 group-hover:ml-0 transition-all" />
                  Size Guide
                </Link>
              </li>
            </ul>

            <div className="pt-4 space-y-2 border-t border-border/50">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Mail size={14} /> <span>hello@ree.com</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Phone size={14} /> <span>+1 (555) 123-4567</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <MapPin size={14} /> <span>Coimbatore, Tamil Nadu</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-border">
        <div className="container mx-auto px-6 py-5">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-xs text-muted-foreground">© {new Date().getFullYear()} Ree. All rights reserved.</p>

            <div className="flex gap-6 text-xs text-muted-foreground">
              <a className="hover:text-foreground">Privacy Policy</a>
              <a className="hover:text-foreground">Terms of Service</a>
              <a className="hover:text-foreground">Cookies</a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
