import { Link } from 'react-router-dom';
import { 
  Heart, 
  Mail, 
  Phone, 
  MapPin, 
  Facebook, 
  Twitter, 
  Instagram, 
  Linkedin,
  Send,
  ArrowRight,
  Sparkles
} from 'lucide-react';

export default function Footer() {
  return (
    <footer className="relative bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 dark:from-black dark:via-gray-950 dark:to-black text-gray-300 overflow-hidden">
      
      {/* Background Decoration */}
      <div className="absolute inset-0 overflow-hidden opacity-10 pointer-events-none">
        <div className="absolute top-0 left-0 w-96 h-96 bg-pink-500 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-purple-500 rounded-full blur-3xl" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        
        {/* Newsletter Section */}
        <div className="mb-16 p-8 md:p-12 rounded-3xl bg-gradient-to-r from-pink-600 via-purple-600 to-indigo-600 relative overflow-hidden">
          <div className="absolute inset-0 opacity-20">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white rounded-full blur-3xl animate-pulse" />
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-white rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
          </div>

          <div className="relative grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            <div>
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 mb-4">
                <Sparkles className="w-4 h-4 text-yellow-300 animate-pulse" />
                <span className="text-xs font-bold text-white">Stay Connected</span>
              </div>
              <h3 className="text-3xl md:text-4xl font-black text-white mb-3">
                Get Updates & Stories
              </h3>
              <p className="text-white/90">
                Subscribe to our newsletter for the latest news and impact stories
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="email"
                placeholder="Enter your email"
                className="flex-1 px-6 py-4 rounded-2xl bg-white/10 backdrop-blur-sm border-2 border-white/20 text-white placeholder-white/60 focus:border-white focus:ring-0 transition-all"
              />
              <button className="px-8 py-4 rounded-2xl bg-white text-purple-600 font-bold hover:bg-gray-100 transition-all hover:scale-105 shadow-xl flex items-center justify-center gap-2 whitespace-nowrap">
                <Send className="w-5 h-5" />
                Subscribe
              </button>
            </div>
          </div>
        </div>

        {/* Main Footer Content */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
          
          {/* About */}
          <div className="animate-fade-in">
            <div className="flex items-center gap-3 mb-6 group">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-pink-500 to-purple-600 rounded-2xl blur-xl opacity-50 group-hover:opacity-75 transition-opacity" />
                <div className="relative p-2 bg-gradient-to-r from-pink-500 to-purple-600 rounded-2xl group-hover:scale-110 transition-transform duration-300">
                  <Heart className="w-6 h-6 text-white" fill="currentColor" />
                </div>
              </div>
              <span className="text-2xl font-black bg-gradient-to-r from-pink-400 via-purple-400 to-indigo-400 bg-clip-text text-transparent">
                CharityCare
              </span>
            </div>
            <p className="text-gray-400 dark:text-gray-500 mb-6 leading-relaxed">
              Making a difference in children's lives through compassion, care, and community support since 2014.
            </p>

            {/* Social Media */}
            <div className="flex gap-3">
              {[
                { Icon: Facebook, href: '#', color: 'hover:bg-blue-500' },
                { Icon: Twitter, href: '#', color: 'hover:bg-sky-500' },
                { Icon: Instagram, href: '#', color: 'hover:bg-pink-500' },
                { Icon: Linkedin, href: '#', color: 'hover:bg-blue-700' }
              ].map(({ Icon, href, color }, index) => (
                <a 
                  key={index}
                  href={href} 
                  className={`p-3 rounded-xl bg-gray-800 dark:bg-gray-900 ${color} text-gray-400 hover:text-white transition-all duration-300 hover:scale-110 hover:shadow-lg`}
                >
                  <Icon className="w-5 h-5" />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div className="animate-fade-in" style={{ animationDelay: '0.1s' }}>
            <h3 className="text-white font-black text-lg mb-6 flex items-center gap-3">
              <span className="w-1.5 h-8 bg-gradient-to-b from-pink-500 to-purple-600 rounded-full shadow-lg shadow-pink-500/50" />
              Quick Links
            </h3>
            <ul className="space-y-3">
              {[
                { to: '/', label: 'Home' },
                { to: '/children', label: 'Children' },
                { to: '/news', label: 'News & Events' },
                { to: '/about', label: 'About Us' },
                { to: '/contact', label: 'Contact' }
              ].map((link) => (
                <li key={link.to}>
                  <Link 
                    to={link.to} 
                    className="text-gray-400 hover:text-white transition-colors inline-flex items-center gap-2 group"
                  >
                    <ArrowRight className="w-4 h-4 text-pink-500 opacity-0 -ml-6 group-hover:opacity-100 group-hover:ml-0 transition-all duration-300" />
                    <span className="group-hover:translate-x-1 transition-transform duration-300">
                      {link.label}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Get Involved */}
          <div className="animate-fade-in" style={{ animationDelay: '0.2s' }}>
            <h3 className="text-white font-black text-lg mb-6 flex items-center gap-3">
              <span className="w-1.5 h-8 bg-gradient-to-b from-green-500 to-emerald-600 rounded-full shadow-lg shadow-green-500/50" />
              Get Involved
            </h3>
            <ul className="space-y-3">
              {[
                { to: '/login', label: 'Become a Donor' },
                { to: '/dashboard/donate', label: 'Make a Donation' },
                { to: '/children', label: 'Sponsor a Child' },
                { to: '/about', label: 'Volunteer' }
              ].map((link) => (
                <li key={link.to}>
                  <Link 
                    to={link.to} 
                    className="text-gray-400 hover:text-white transition-colors inline-flex items-center gap-2 group"
                  >
                    <ArrowRight className="w-4 h-4 text-green-500 opacity-0 -ml-6 group-hover:opacity-100 group-hover:ml-0 transition-all duration-300" />
                    <span className="group-hover:translate-x-1 transition-transform duration-300">
                      {link.label}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="animate-fade-in" style={{ animationDelay: '0.3s' }}>
            <h3 className="text-white font-black text-lg mb-6 flex items-center gap-3">
              <span className="w-1.5 h-8 bg-gradient-to-b from-blue-500 to-cyan-600 rounded-full shadow-lg shadow-blue-500/50" />
              Contact Us
            </h3>
            <ul className="space-y-4">
              <li className="flex items-start gap-3 group">
                <div className="p-2 rounded-lg bg-gray-800 dark:bg-gray-900 group-hover:bg-blue-500 transition-colors">
                  <MapPin className="w-4 h-4 text-blue-400 group-hover:text-white transition-colors" />
                </div>
                <span className="text-gray-400 group-hover:text-white transition-colors text-sm leading-relaxed">
                  123 Charity Street<br />
                  Addis Ababa, Ethiopia
                </span>
              </li>
              <li className="flex items-center gap-3 group">
                <div className="p-2 rounded-lg bg-gray-800 dark:bg-gray-900 group-hover:bg-green-500 transition-colors">
                  <Phone className="w-4 h-4 text-green-400 group-hover:text-white transition-colors" />
                </div>
                <span className="text-gray-400 group-hover:text-white transition-colors text-sm">
                  +251 11 123 4567
                </span>
              </li>
              <li className="flex items-center gap-3 group">
                <div className="p-2 rounded-lg bg-gray-800 dark:bg-gray-900 group-hover:bg-purple-500 transition-colors">
                  <Mail className="w-4 h-4 text-purple-400 group-hover:text-white transition-colors" />
                </div>
                <span className="text-gray-400 group-hover:text-white transition-colors text-sm">
                  info@charitycare.org
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-gray-800 dark:border-gray-900">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-gray-400 dark:text-gray-500 text-sm text-center md:text-left">
              &copy; {new Date().getFullYear()} CharityCare. All rights reserved. Made with{' '}
              <Heart className="w-4 h-4 inline text-pink-500 fill-current animate-pulse" />{' '}
              for children in need.
            </p>

            <div className="flex gap-6 text-sm">
              <Link to="/privacy" className="text-gray-400 hover:text-white transition-colors">
                Privacy Policy
              </Link>
              <Link to="/terms" className="text-gray-400 hover:text-white transition-colors">
                Terms of Service
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
