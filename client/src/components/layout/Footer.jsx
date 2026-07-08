import { Link } from 'react-router-dom';
import { PhoneIcon, EmailIcon, WebIcon } from '../ui/Icons';

export default function Footer() {
  const services = [
    'Income Tax Preparation', 'Bookkeeping Services', 'Payroll Services',
    'HST Filing', 'Charitable Tax Filing', 'Corporate Filing',
    'Citizenship Applications', 'Sponsorship Applications', 'PR Renewal'
  ];

  return (
    <footer className="bg-brown-900 text-brown-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="lg:col-span-1">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-brown-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg font-serif">R</span>
              </div>
              <div>
                <div className="font-bold text-white text-lg font-serif">Ray Stephens</div>
                <div className="text-forest-400 text-xs tracking-wide">TAX SERVICES</div>
              </div>
            </div>
            <p className="text-sm text-brown-300 leading-relaxed">
              Remote income tax, payroll, and bookkeeping services for Canadian individuals and businesses. Professional. Reliable. Affordable.
            </p>
          </div>

          {/* Services */}
          <div className="lg:col-span-2">
            <h3 className="text-white font-semibold mb-4 text-sm tracking-wider uppercase">Our Services</h3>
            <div className="grid grid-cols-2 gap-2">
              {services.map(s => (
                <Link key={s} to="/services" className="text-sm text-brown-300 hover:text-forest-400 transition-colors">
                  {s}
                </Link>
              ))}
            </div>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-white font-semibold mb-4 text-sm tracking-wider uppercase">Contact</h3>
            <div className="space-y-3">
              <a href="tel:4168249772" className="flex items-center gap-2 text-sm text-brown-300 hover:text-white transition-colors">
                <PhoneIcon className="w-4 h-4 text-forest-400 flex-shrink-0" />
                (416) 824-9772
              </a>
              <a href="mailto:raystephenstax@gmail.com" className="flex items-center gap-2 text-sm text-brown-300 hover:text-white transition-colors">
                <EmailIcon className="w-4 h-4 text-forest-400 flex-shrink-0" />
                raystephenstax@gmail.com
              </a>
              <a href="https://raystephens.ca" target="_blank" rel="noreferrer" className="flex items-center gap-2 text-sm text-brown-300 hover:text-white transition-colors">
                <WebIcon className="w-4 h-4 text-forest-400 flex-shrink-0" />
                raystephens.ca
              </a>
              <div className="text-sm text-brown-300 mt-2">
                <div className="font-medium text-brown-200 mb-1">Hours</div>
                Mon–Fri: 9am – 6pm EST<br />
                Sat: 10am – 4pm EST
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-brown-700 mt-12 pt-6 flex flex-col sm:flex-row justify-between items-center gap-4 text-sm text-brown-400">
          <p>&copy; {new Date().getFullYear()} Ray Stephens Tax Services. All rights reserved.</p>
          <div className="flex gap-6">
            <Link to="/" className="hover:text-white transition-colors">Privacy Policy</Link>
            <Link to="/" className="hover:text-white transition-colors">Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
