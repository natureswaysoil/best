import Link from 'next/link';
import { Facebook, Instagram, Twitter, Mail, Phone, MapPin } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-soil-brown-900 text-white">
      <div className="max-w-7xl mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          
          {/* Company Info */}
          <div className="space-y-4">
            <div>
              <p className="text-2xl font-extrabold tracking-tight">Nature&apos;s Way Soil</p>
              <p className="text-xs uppercase tracking-[0.35em] text-nature-green-300 mt-1">Family Farm Since 1955</p>
            </div>
            <p className="text-gray-300 leading-relaxed">
              Family-owned farm providing microbe-rich fertilizers, biochar, and compost. 
              Use as directed on the label.
            </p>
            <div className="flex space-x-4">
              <a
                href="https://www.facebook.com/natureswaysoil"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Nature's Way Soil on Facebook"
                className="text-gray-300 hover:text-nature-green-400 transition-colors"
              >
                <Facebook className="w-5 h-5" />
              </a>
              <a
                href="https://www.instagram.com/natureswaysoil"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Nature's Way Soil on Instagram"
                className="text-gray-300 hover:text-nature-green-400 transition-colors"
              >
                <Instagram className="w-5 h-5" />
              </a>
              <a
                href="https://twitter.com/natureswaysoil"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Nature's Way Soil on X"
                className="text-gray-300 hover:text-nature-green-400 transition-colors"
              >
                <Twitter className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-semibold text-lg mb-4">Quick Links</h3>
            <ul className="space-y-2">
              <li>
                <Link href="/shop" className="text-gray-300 hover:text-white transition-colors">
                  Shop Products
                </Link>
              </li>
              <li>
                <Link href="/about" className="text-gray-300 hover:text-white transition-colors">
                  Our Story
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-gray-300 hover:text-white transition-colors">
                  Contact Us
                </Link>
              </li>
              <li>
                <a
                  href="https://farmvoicerecords.com"
                  target="_blank"
                  rel="noopener"
                  className="text-gray-300 hover:text-white transition-colors"
                >
                  FarmVoice Records
                </a>
              </li>
              <li>
                <Link href="/terms" className="text-gray-300 hover:text-white transition-colors">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="text-gray-300 hover:text-white transition-colors">
                  Privacy Policy
                </Link>
              </li>
            </ul>
          </div>

          {/* Products */}
          <div>
            <h3 className="font-semibold text-lg mb-4">Products</h3>
            <ul className="space-y-2">
              <li>
                <Link href="/shop" className="text-gray-300 hover:text-white transition-colors">
                  All Products
                </Link>
              </li>
              <li>
                <Link href="/dog-urine-lawn-repair" className="text-gray-300 hover:text-white transition-colors">
                  Dog Spot Lawn Repair
                </Link>
              </li>
              <li>
                <Link href="/compacted-clay-soil" className="text-gray-300 hover:text-white transition-colors">
                  Clay Soil Conditioners
                </Link>
              </li>
              <li>
                <Link href="/product/liquid-biochar-soil-conditioner" className="text-gray-300 hover:text-white transition-colors">
                  Liquid Biochar
                </Link>
              </li>
              <li>
                <Link href="/pasture-hay-farmers" className="text-gray-300 hover:text-white transition-colors">
                  Hay &amp; Pasture
                </Link>
              </li>
              <li>
                <Link href="/blog" className="text-gray-300 hover:text-white transition-colors">
                  Guides
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="font-semibold text-lg mb-4">Get In Touch</h3>
            <div className="space-y-3">
              <div className="flex items-start space-x-3">
                <MapPin className="w-5 h-5 text-nature-green-400 mt-0.5 flex-shrink-0" />
                <span className="text-gray-300">
                  533 Eden Church Rd.<br />
                  Snow Hill, NC 28580
                </span>
              </div>
              <div className="flex items-center space-x-3">
                <Phone className="w-5 h-5 text-nature-green-400" />
                <span className="text-gray-300">(252) 560-7390</span>
              </div>
              <div className="flex items-center space-x-3">
                <Mail className="w-5 h-5 text-nature-green-400" />
                <span className="text-gray-300">sales@natureswaysoil.com</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-gray-700 mt-12 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <p className="text-gray-400 text-sm">
              &copy; {new Date().getFullYear()} Nature&apos;s Way Soil. All rights reserved.
            </p>
            <div className="flex space-x-6">
              <Link href="/privacy" className="text-gray-400 hover:text-white text-sm transition-colors">
                Privacy Policy
              </Link>
              <Link href="/terms" className="text-gray-400 hover:text-white text-sm transition-colors">
                Terms of Service
              </Link>
              <Link href="/sitemap" className="text-gray-400 hover:text-white text-sm transition-colors">
                Sitemap
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}