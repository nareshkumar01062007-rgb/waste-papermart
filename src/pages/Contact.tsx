import React from 'react';
import { MapPin, Phone, Mail, Clock, MessageSquare, HelpCircle } from 'lucide-react';
import { useContact } from '../context/ContactContext';
import { motion } from 'motion/react';

const Contact = () => {
  const { details } = useContact();

  const contactInfo = [
    {
      title: 'ADDRESS',
      content: details.address,
      icon: MapPin,
      color: 'bg-blue-500/10 text-blue-600'
    },
    {
      title: 'PHONE',
      content: details.phone,
      icon: Phone,
      color: 'bg-emerald-500/10 text-emerald-600'
    },
    {
      title: 'EMAIL',
      content: details.email,
      icon: Mail,
      color: 'bg-purple-500/10 text-purple-600'
    },
    {
      title: 'WORKING HOURS',
      content: details.workingHours,
      icon: Clock,
      color: 'bg-amber-500/10 text-amber-600'
    }
  ];

  const faqs = [
    {
      q: 'HOW DO I SELL MY SCRAP TO YOU?',
      a: 'YOU CAN VISIT OUR SHOP IN PUDUPET OR CALL US FOR A DOORSTEP PICKUP. WE WEIGH THE MATERIAL AND PAY YOU INSTANTLY.'
    },
    {
      q: 'WHAT IS THE MINIMUM QUANTITY FOR PICKUP?',
      a: 'FOR HOUSEHOLDS, WE RECOMMEND AT LEAST 20KG. FOR BUSINESSES AND SHOPS, WE PROVIDE PICKUP FOR ANY QUANTITY ABOVE 50KG.'
    },
    {
      q: 'HOW DO YOU CALCULATE THE PRICE?',
      a: 'PRICES ARE CALCULATED BASED ON THE DAILY MARKET RATE PER KG. WE WEIGH THE MATERIAL IN FRONT OF YOU USING DIGITAL SCALES.'
    }
  ];

  return (
    <div className="flex flex-col w-full space-y-24 pb-24">
      {/* Header */}
      <section className="bg-slate-900 py-24 text-white text-center space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-4xl mx-auto px-4"
        >
          <h1 className="text-4xl md:text-6xl font-extrabold uppercase tracking-tight">CONTACT US</h1>
          <p className="text-slate-400 max-w-2xl mx-auto text-lg uppercase">
            HAVE QUESTIONS ABOUT SCRAP PRICES OR BULK PICKUPS? REACH OUT TO US TODAY.
          </p>
        </motion.div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-20">
          {/* Contact Details */}
          <div className="space-y-12">
            <div className="space-y-8">
              <h2 className="text-3xl font-extrabold text-slate-900 uppercase tracking-tight">VISIT OUR SHOP</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                {contactInfo.map((item, index) => (
                  <div key={index} className="flex items-start space-x-4">
                    <div className={`p-4 rounded-2xl ${item.color} flex-shrink-0 shadow-sm`}>
                      <item.icon className="w-6 h-6" />
                    </div>
                    <div className="space-y-1">
                      <p className="font-bold text-slate-900 text-sm uppercase tracking-wider">{item.title}</p>
                      <p className={`text-slate-600 text-sm leading-relaxed ${item.title === 'EMAIL' ? 'lowercase' : 'uppercase'}`}>{item.content}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* WhatsApp CTA */}
            <div className="p-10 bg-emerald-50 rounded-[2.5rem] border border-emerald-100 flex flex-col sm:flex-row items-center justify-between gap-8 shadow-sm">
              <div className="flex items-center space-x-5">
                <div className="p-4 bg-emerald-500 rounded-2xl text-white shadow-lg shadow-emerald-500/20">
                  <MessageSquare className="w-8 h-8" />
                </div>
                <div>
                  <p className="font-bold text-emerald-900 text-lg uppercase">CHAT ON WHATSAPP</p>
                  <p className="text-emerald-700 text-sm uppercase font-medium">GET INSTANT QUOTES FOR YOUR SCRAP</p>
                </div>
              </div>
              <a
                href={`https://api.whatsapp.com/send?phone=${details.whatsappNumber.replace(/\D/g, '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center px-8 py-4 rounded-2xl bg-emerald-500 text-white font-bold hover:bg-emerald-600 transition-all shadow-xl shadow-emerald-500/20 uppercase whitespace-nowrap"
              >
                OPEN WHATSAPP
              </a>
            </div>

            {/* Map */}
            <div className="rounded-[2.5rem] overflow-hidden h-[400px] shadow-2xl border border-slate-100 bg-slate-50 relative group">
              <iframe
                src={details.mapEmbedUrl}
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="Shop Location"
                className="grayscale hover:grayscale-0 transition-all duration-700"
              ></iframe>
            </div>
          </div>

          {/* FAQ */}
          <div className="space-y-12">
            <div className="bg-slate-50 p-10 md:p-12 rounded-[3rem] border border-slate-200 space-y-10">
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-primary/10 rounded-xl text-primary">
                  <HelpCircle className="w-8 h-8" />
                </div>
                <h3 className="text-2xl font-bold text-slate-900 uppercase">FREQUENTLY ASKED QUESTIONS</h3>
              </div>
              <div className="space-y-8">
                {faqs.map((faq, index) => (
                  <div key={index} className="space-y-3 group">
                    <p className="font-bold text-slate-900 text-base uppercase flex items-center">
                      <span className="w-1.5 h-1.5 bg-primary rounded-full mr-3 group-hover:scale-150 transition-transform"></span>
                      {faq.q}
                    </p>
                    <p className="text-slate-600 text-sm leading-relaxed uppercase pl-4.5 border-l-2 border-slate-200 group-hover:border-primary transition-colors">
                      {faq.a}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Contact;
