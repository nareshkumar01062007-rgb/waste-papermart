import React from 'react';
import { motion } from 'motion/react';
import { useContact } from '../context/ContactContext';
import { Recycle, ShieldCheck, Clock, Award } from 'lucide-react';

const About = () => {
  const { details } = useContact();

  const values = [
    {
      title: 'HONEST WEIGHING',
      description: 'WE USE CERTIFIED DIGITAL SCALES TO ENSURE 100% ACCURACY IN EVERY TRANSACTION.',
      icon: ShieldCheck
    },
    {
      title: 'FAST SERVICE',
      description: 'WE VALUE YOUR TIME. OUR PICKUP AND WEIGHING PROCESS IS QUICK AND EFFICIENT.',
      icon: Clock
    },
    {
      title: 'BEST RATES',
      description: 'WE MONITOR MARKET TRENDS DAILY TO PROVIDE YOU WITH THE HIGHEST POSSIBLE VALUE.',
      icon: Award
    }
  ];

  return (
    <div className="flex flex-col w-full space-y-24 pb-24">
      {/* Header Section */}
      <section className="bg-slate-900 py-24 text-white text-center space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-4xl mx-auto px-4"
        >
          <h1 className="text-4xl md:text-6xl font-extrabold uppercase tracking-tight">
            {details.aboutTitle}
          </h1>
          <p className="text-slate-400 max-w-2xl mx-auto text-lg uppercase">
            {details.aboutSubtitle}
          </p>
        </motion.div>
      </section>

      {/* Story Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div className="space-y-8">
            <div className="inline-flex items-center px-4 py-2 rounded-full bg-primary/10 text-primary border border-primary/20 text-sm font-bold uppercase">
              <Recycle className="w-4 h-4 mr-2" />
              OUR STORY
            </div>
            <h2 className="text-3xl md:text-5xl font-extrabold text-slate-900 leading-tight uppercase">
              {details.aboutStoryTitle}
            </h2>
            <div className="space-y-6 text-slate-600 text-lg leading-relaxed uppercase">
              <p>{details.aboutStoryContent1}</p>
              <p>{details.aboutStoryContent2}</p>
            </div>
          </div>
          <div className="relative">
            <div className="aspect-square rounded-[3rem] overflow-hidden shadow-2xl">
              <img 
                src="https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&q=80" 
                alt="Recycling Facility" 
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="absolute -bottom-10 -left-10 bg-white p-8 rounded-3xl shadow-xl border border-slate-100 hidden md:block">
              <div className="text-4xl font-black text-primary mb-1 uppercase">15+</div>
              <div className="text-sm font-bold text-slate-500 uppercase tracking-wider">YEARS OF TRUST</div>
            </div>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-24 bg-slate-50 -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16 space-y-4">
            <h2 className="text-4xl font-extrabold text-slate-900 uppercase tracking-tight">OUR CORE VALUES</h2>
            <p className="text-slate-600 max-w-2xl mx-auto uppercase">WHAT MAKES US THE PREFERRED CHOICE FOR RECYCLING IN CHENNAI.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {values.map((value, index) => (
              <div key={index} className="bg-white p-10 rounded-[2.5rem] shadow-sm border border-slate-100 space-y-6 text-center">
                <div className="w-16 h-16 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mx-auto">
                  <value.icon className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 uppercase">{value.title}</h3>
                <p className="text-slate-600 uppercase leading-relaxed">{value.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;
