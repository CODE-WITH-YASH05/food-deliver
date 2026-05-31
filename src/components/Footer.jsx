import React from 'react'
import { Link } from 'react-router-dom'

const Footer = () => {
  const currentYear = new Date().getFullYear()

  const footerLinks = {
    company: ['About Us', 'Careers', 'Press', 'Blog'],
    support: ['Help Center', 'Safety', 'Cancellation', 'Report Issue'],
    legal: ['Privacy Policy', 'Terms of Service', 'Cookie Policy', 'Accessibility'],
    partner: ['Partner with Us', 'Advertise', 'Ride with Us', 'Become a Chef']
  }

  return (
    <footer className="w-full mt-20 border-t border-white/5 bg-surface-container-lowest">
      <div className="container mx-auto px-6 md:px-12 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 mb-12">
          {/* Brand Column */}
          <div className="lg:col-span-1">
            <div className="text-3xl font-black tracking-tighter gradient-text mb-4">GRAFIX</div>
            <p className="text-white/40 text-sm uppercase tracking-widest max-w-xs">
              Designing the sensory landscape of digital delivery.
            </p>
            <div className="flex gap-4 mt-6">
              <a href="#" className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-white/40 hover:text-primary-container hover:bg-white/10 transition-all">
                <span className="material-symbols-outlined text-lg">groups</span>
              </a>
              <a href="#" className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-white/40 hover:text-primary-container hover:bg-white/10 transition-all">
                <span className="material-symbols-outlined text-lg">photo_camera</span>
              </a>
              <a href="#" className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-white/40 hover:text-primary-container hover:bg-white/10 transition-all">
                <span className="material-symbols-outlined text-lg">alternate_email</span>
              </a>
            </div>
          </div>

          {/* Links Columns */}
          <div>
            <h4 className="text-white font-bold mb-4">Company</h4>
            <ul className="space-y-3">
              {footerLinks.company.map((link) => (
                <li key={link}>
                  <a href="#" className="text-white/40 text-sm hover:text-primary-container transition-colors">
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="text-white font-bold mb-4">Support</h4>
            <ul className="space-y-3">
              {footerLinks.support.map((link) => (
                <li key={link}>
                  <a href="#" className="text-white/40 text-sm hover:text-primary-container transition-colors">
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="text-white font-bold mb-4">Legal</h4>
            <ul className="space-y-3">
              {footerLinks.legal.map((link) => (
                <li key={link}>
                  <a href="#" className="text-white/40 text-sm hover:text-primary-container transition-colors">
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="text-white font-bold mb-4">Partner</h4>
            <ul className="space-y-3">
              {footerLinks.partner.map((link) => (
                <li key={link}>
                  <a href="#" className="text-white/40 text-sm hover:text-primary-container transition-colors">
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="flex flex-col md:flex-row justify-between items-center pt-8 border-t border-white/5">
          <div className="flex flex-wrap justify-center gap-6 mb-4 md:mb-0">
            <a href="#" className="text-white/40 text-xs uppercase tracking-widest hover:text-primary-container transition-colors">
              Privacy Policy
            </a>
            <a href="#" className="text-white/40 text-xs uppercase tracking-widest hover:text-primary-container transition-colors">
              Terms of Service
            </a>
            <a href="#" className="text-white/40 text-xs uppercase tracking-widest hover:text-primary-container transition-colors">
              Partner with Us
            </a>
            <a href="#" className="text-white/40 text-xs uppercase tracking-widest hover:text-primary-container transition-colors">
              Contact
            </a>
          </div>
          <div className="text-white/40 text-xs uppercase tracking-widest">
            © {currentYear} High-Grafix Culinary Experience. All Rights Reserved.
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer