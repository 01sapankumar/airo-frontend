import { Facebook, Instagram, Linkedin, Mail, MapPin, Phone, Shield } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-700 bg-slate-900/40 text-slate-300">
      <div className="max-w-7xl mx-auto px-6 py-12 grid gap-10 md:grid-cols-4">
        <div>
          <div className="text-white font-semibold text-lg">AIRO Parts</div>
          <p className="mt-3 text-sm">High‑quality auto parts and accessories engineered for performance and durability.</p>
          <div className="mt-4 flex items-center gap-3">
            <a className="p-2 rounded-md border border-slate-700 hover:border-slate-600" href="#" aria-label="Facebook">
              <Facebook className="h-4 w-4" />
            </a>
            <a className="p-2 rounded-md border border-slate-700 hover:border-slate-600" href="#" aria-label="Instagram">
              <Instagram className="h-4 w-4" />
            </a>
            <a className="p-2 rounded-md border border-slate-700 hover:border-slate-600" href="#" aria-label="LinkedIn">
              <Linkedin className="h-4 w-4" />
            </a>
          </div>
        </div>

        <div>
          <div className="text-white font-medium mb-3">Shop</div>
          <ul className="space-y-2 text-sm">
            <li><a className="hover:text-white" href="#catalog">Categories</a></li>
            <li><a className="hover:text-white" href="#">New Arrivals</a></li>
            <li><a className="hover:text-white" href="#">Best Sellers</a></li>
            <li><a className="hover:text-white" href="#">Deals</a></li>
          </ul>
        </div>

        <div>
          <div className="text-white font-medium mb-3">Support</div>
          <ul className="space-y-2 text-sm">
            <li><a className="hover:text-white" href="#contact">Contact Us</a></li>
            <li><a className="hover:text-white" href="#">Shipping & Returns</a></li>
            <li><a className="hover:text-white" href="#">Warranty</a></li>
            <li><a className="hover:text-white" href="#payments">Payments</a></li>
          </ul>
        </div>

        <div>
          <div className="text-white font-medium mb-3">Get in touch</div>
          <ul className="space-y-2 text-sm">
            <li className="flex items-start gap-2"><Phone className="h-4 w-4 mt-0.5" /> +1 (555) 123‑4567</li>
            <li className="flex items-start gap-2"><Mail className="h-4 w-4 mt-0.5" /> support@airoparts.com</li>
            <li className="flex items-start gap-2"><MapPin className="h-4 w-4 mt-0.5" /> 100 Auto Park Ave, Suite 12, CA</li>
          </ul>
          <div className="mt-4 inline-flex items-center gap-2 text-xs text-slate-400">
            <Shield className="h-4 w-4" /> Secure checkout & buyer protection
          </div>
        </div>
      </div>

      <div className="border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <div>© {new Date().getFullYear()} AIRO Parts. All rights reserved.</div>
          <div className="flex items-center gap-4">
            <a href="#" className="hover:text-slate-300">Privacy Policy</a>
            <a href="#" className="hover:text-slate-300">Terms of Service</a>
            <a href="#" className="hover:text-slate-300">Cookies</a>
          </div>
        </div>
      </div>
    </footer>
  )
}
