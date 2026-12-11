import React from 'react';
import { ArrowRight, Recycle, IndianRupee, Truck, CheckCircle2, Building2, MessageSquare, MapPin, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { useContact } from '../context/ContactContext';

const Home = () => {
  const { details, materials } = useContact();

  const features = [
    {
      title: 'BEST MARKET RATES',
      description: 'WE OFFER THE MOST COMPETITIVE PRICES FOR ALL TYPES OF SCRAP MATERIALS IN CHENNAI.',
      icon: IndianRupee,
    },
    {
      title: 'DOORSTEP PICKUP',
      description: 'CONVENIENT PICKUP SERVICES FOR BULK QUANTITIES FROM YOUR HOME, SHOP, OR OFFICE.',
      icon: Truck,
    },
    {
      title: 'ECO-FRIENDLY',
      description: 'WE ENSURE ALL COLLECTED MATERIALS ARE RECYCLED RESPONSIBLY TO PROTECT OUR ENVIRONMENT.',
      icon: Recycle,
    },
  ];

  const steps = [
    {
      title: 'CONTACT US',
      description: 'CALL US OR SEND A WHATSAPP MESSAGE WITH DETAILS OF YOUR SCRAP MATERIALS.',
      icon: Phone
    },
    {
      title: 'GET A QUOTE',
      description: 'WE PROVIDE AN ESTIMATED QUOTE BASED ON CURRENT MARKET RATES AND MATERIAL TYPE.',
      icon: IndianRupee
    },
    {
      title: 'SCHEDULE PICKUP',
      description: 'WE ARRANGE A CONVENIENT TIME FOR COLLECTION AND WEIGHING AT YOUR LOCATION.',
      icon: Truck
    },
    {
      title: 'INSTANT PAYMENT',
      description: 'RECEIVE IMMEDIATE PAYMENT VIA CASH OR UPI ONCE WEIGHING IS COMPLETED.',
      icon: CheckCircle2
    }
  ];

  return (
    <div className="flex flex-col w-full space-y-24 pb-24">
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center bg-slate-900 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-r from-slate-900 via-slate-900/80 to-transparent"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 py-20">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-3xl space-y-8"
          >
            <div className="inline-flex items-center px-4 py-2 rounded-full bg-primary/20 text-primary border border-primary/20 text-sm font-bold uppercase tracking-wider">
              <Recycle className="w-4 h-4 mr-2" />
              CHENNAI'S TRUSTED RECYCLING PARTNER
            </div>
            <h1 className="text-5xl md:text-7xl font-extrabold text-white leading-tight uppercase">
              {(details.homeHeroTitle || '').split(' ').map((word, i) => (
                <span key={i}>
                  {word === 'SCRAP' ? <span className="text-primary italic">SCRAP</span> : 
                   word === 'VALUE' ? <span className="text-secondary">VALUE</span> : word}{' '}
                </span>
              ))}
            </h1>
            <p className="text-xl text-slate-300 leading-relaxed max-w-2xl uppercase">
              {details.homeHeroSubtitle}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <Link
                to="/contact"
                className="px-8 py-4 bg-primary text-white rounded-xl font-bold text-lg hover:bg-primary-dark transition-all shadow-lg shadow-primary/20 text-center uppercase"
              >
                SELL YOUR SCRAP NOW
              </Link>
              <Link
                to="/gallery"
                className="px-8 py-4 bg-white/10 text-white border border-white/20 rounded-xl font-bold text-lg hover:bg-white/20 transition-all backdrop-blur-sm text-center uppercase"
              >
                VIEW GALLERY
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.2 }}
              viewport={{ once: true }}
              className="flex flex-col items-center text-center space-y-6 p-8 rounded-3xl hover:bg-slate-50 transition-colors group"
            >
              <div className="w-20 h-20 rounded-2xl bg-primary/10 text-primary flex items-center justify-center group-hover:scale-110 transition-transform">
                <feature.icon className="w-10 h-10" />
              </div>
              <h3 className="text-2xl font-bold text-slate-900 uppercase">{feature.title}</h3>
              <p className="text-slate-600 leading-relaxed uppercase">{feature.description}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Featured Materials */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center space-y-4 mb-16">
          <h2 className="text-3xl md:text-5xl font-extrabold text-slate-900 uppercase">WHAT WE BUY</h2>
          <p className="text-slate-600 max-w-2xl mx-auto text-lg uppercase">
            WE ACCEPT A WIDE RANGE OF RECYCLABLE MATERIALS. FROM HOUSEHOLD WASTE PAPER TO INDUSTRIAL METAL SCRAP.
          </p>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {materials.slice(0, 4).map((material: any) => (
            <div key={material.id} className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden flex flex-col card-hover">
              <div className="h-48 w-full overflow-hidden">
                <img 
                  src={material.image || 'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&q=80'} 
                  alt={material.name} 
                  className="w-full h-full object-cover" 
                  referrerPolicy="no-referrer" 
                />
              </div>
              <div className="p-6 flex flex-col items-center text-center flex-1">
                <h3 className="text-xl font-bold text-slate-900 mb-3 uppercase">{material.name}</h3>
                <p className="text-slate-600 text-sm leading-relaxed mb-4 uppercase">{material.description}</p>
                <div className="mt-auto w-full space-y-4">
                  <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                    <span className="text-xs font-bold text-slate-400 uppercase">TODAY'S RATE</span>
                    <span className="text-xl font-extrabold text-primary">₹{material.defaultPrice}/KG</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
        
        <div className="text-center mt-12">
          <Link
            to="/materials"
            className="inline-flex items-center text-primary font-bold hover:underline uppercase"
          >
            VIEW ALL MATERIALS WE ACCEPT
            <ArrowRight className="ml-2 w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-24 bg-slate-50 -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16 space-y-4">
            <h2 className="text-4xl font-extrabold text-slate-900 uppercase tracking-tight">HOW IT WORKS</h2>
            <p className="text-slate-600 max-w-2xl mx-auto uppercase">{details.homeHowItWorksSubtitle}</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 relative">
            <div className="hidden lg:block absolute top-1/2 left-0 w-full h-0.5 bg-slate-200 -translate-y-1/2 z-0"></div>
            {steps.map((step, index) => (
              <div key={index} className="relative z-10 flex flex-col items-center text-center space-y-6">
                <div className="w-16 h-16 rounded-full bg-primary text-white flex items-center justify-center font-bold text-xl shadow-lg border-4 border-white">
                  {index + 1}
                </div>
                <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 w-full flex-1">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center mx-auto mb-4">
                    <step.icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mb-2 uppercase">{step.title}</h3>
                  <p className="text-slate-600 text-sm uppercase">{step.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Business Focus Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 overflow-hidden">
        <div className="flex flex-col items-center text-center space-y-8 max-w-4xl mx-auto">
          <div className="inline-flex items-center px-4 py-1.5 rounded-full bg-secondary/10 text-secondary text-sm font-bold border border-secondary/20 uppercase">
            <Building2 className="w-4 h-4 mr-2" />
            FOR BUSINESSES & SHOPS
          </div>
          <h2 className="text-4xl md:text-5xl font-extrabold text-slate-900 leading-tight uppercase">
            {(details.homeBusinessTitle || '').split(' ').map((word, i) => (
              <span key={i}>
                {word === 'BUSINESS' ? <span className="text-primary italic">BUSINESS</span> : word}{' '}
              </span>
            ))}
          </h2>
          <p className="text-lg text-slate-600 leading-relaxed uppercase">
            {details.homeBusinessContent}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 w-full">
            {[
              'BEST MARKET RATES GUARANTEED',
              'SCHEDULED WEEKLY/MONTHLY PICKUPS',
              'CERTIFIED DIGITAL WEIGHING',
              'PROFESSIONAL SERVICE'
            ].map((item, i) => (
              <div key={i} className="flex items-center justify-center space-x-3 text-slate-700 font-semibold uppercase bg-slate-50 p-4 rounded-2xl">
                <CheckCircle2 className="w-5 h-5 text-primary" />
                <span>{item}</span>
              </div>
            ))}
          </div>
          <Link
            to="/contact"
            className="inline-flex items-center px-10 py-5 bg-slate-900 text-white rounded-2xl font-bold hover:bg-slate-800 transition-all uppercase shadow-xl"
          >
            GET A BUSINESS QUOTE
            <ArrowRight className="ml-2 w-5 h-5" />
          </Link>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-primary relative overflow-hidden -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center relative z-10 space-y-8">
          <h2 className="text-4xl md:text-6xl font-extrabold text-white uppercase">READY TO SELL YOUR SCRAP?</h2>
          <p className="text-xl text-white/80 max-w-2xl mx-auto uppercase">
            CONTACT US NOW FOR THE BEST RATES AND HASSLE-FREE PICKUP SERVICE.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <a
              href={`tel:${details.phone.replace(/\s+/g, '')}`}
              className="px-10 py-5 bg-white text-primary rounded-2xl font-bold text-xl hover:bg-slate-100 transition-all shadow-2xl uppercase"
            >
              CALL US NOW
            </a>
            <a
              href={`https://api.whatsapp.com/send?phone=${details.whatsappNumber.replace(/\D/g, '')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-10 py-5 bg-emerald-500 text-white rounded-2xl font-bold text-xl hover:bg-emerald-600 transition-all shadow-2xl flex items-center justify-center uppercase"
            >
              <MessageSquare className="w-6 h-6 mr-2" />
              WHATSAPP US
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
