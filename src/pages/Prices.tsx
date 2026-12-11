import React from 'react';
import { IndianRupee, Clock, TrendingUp, ArrowRight } from 'lucide-react';
import { useContact } from '../context/ContactContext';
import { Link } from 'react-router-dom';

const Prices = () => {
  const { materials, lastUpdated } = useContact();

  const formattedDate = new Date(lastUpdated).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  return (
    <div className="flex flex-col w-full space-y-16 pb-24">
      {/* Header */}
      <section className="bg-slate-900 py-24 text-white text-center space-y-8">
        <div className="inline-flex items-center px-4 py-2 rounded-full bg-white/10 text-amber-400 border border-white/10 text-sm font-bold uppercase tracking-wider">
          <Clock className="w-4 h-4 mr-2" />
          LAST UPDATED: {formattedDate}
        </div>
        <h1 className="text-4xl md:text-6xl font-extrabold uppercase tracking-tight">DAILY PRICE UPDATES</h1>
        <p className="text-slate-400 max-w-2xl mx-auto text-lg uppercase">
          CHECK TODAY'S MARKET RATES FOR VARIOUS SCRAP MATERIALS. PRICES ARE PER KILOGRAM (KG).
        </p>
      </section>

      {/* Price Table */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 -mt-20">
        <div className="bg-white rounded-[2.5rem] shadow-2xl border border-slate-100 overflow-hidden">
          <div className="p-8 md:p-12 border-b flex flex-col md:flex-row md:items-center justify-between gap-6 bg-slate-50/50">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-primary/10 rounded-2xl text-primary">
                <IndianRupee className="w-8 h-8" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-slate-900 uppercase">CURRENT MARKET RATES</h2>
                <p className="text-slate-500 text-sm font-bold uppercase tracking-wider">PRICES SUBJECT TO DAILY MARKET FLUCTUATIONS</p>
              </div>
            </div>
            <div className="flex items-center space-x-2 text-emerald-600 font-bold uppercase text-sm bg-emerald-50 px-4 py-2 rounded-full">
              <TrendingUp className="w-4 h-4" />
              <span>LIVE UPDATES</span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-widest">
                  <th className="px-8 py-6 font-black">MATERIAL NAME</th>
                  <th className="px-8 py-6 font-black">CATEGORY</th>
                  <th className="px-8 py-6 font-black text-right">PRICE (PER KG)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {materials.map((m: any) => (
                  <tr key={m.id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="px-8 py-8">
                      <div className="flex items-center space-x-5">
                        <div className="w-14 h-14 rounded-2xl bg-slate-100 overflow-hidden flex-shrink-0 border border-slate-200">
                          {m.image ? (
                            <img src={m.image} alt={m.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-slate-400">
                              <IndianRupee className="w-6 h-6" />
                            </div>
                          )}
                        </div>
                        <span className="font-bold text-slate-900 uppercase tracking-tight text-lg">{m.name}</span>
                      </div>
                    </td>
                    <td className="px-8 py-8">
                      <span className="px-4 py-1.5 rounded-full bg-slate-100 text-slate-600 text-[10px] font-black uppercase tracking-widest border border-slate-200">
                        {m.category}
                      </span>
                    </td>
                    <td className="px-8 py-8 text-right">
                      <div className="flex flex-col items-end">
                        <span className="text-3xl font-black text-primary">₹{m.defaultPrice}</span>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">PER KILOGRAM</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Info Section */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-amber-50 border border-amber-100 rounded-3xl p-8 flex flex-col md:flex-row items-center gap-8">
          <div className="w-16 h-16 bg-amber-100 rounded-2xl flex items-center justify-center text-amber-600 flex-shrink-0">
            <TrendingUp className="w-8 h-8" />
          </div>
          <div className="flex-1 space-y-2 text-center md:text-left">
            <h3 className="text-xl font-bold text-amber-900 uppercase">BULK QUANTITY PRICING</h3>
            <p className="text-amber-700 uppercase text-sm leading-relaxed">
              HAVE A LARGE QUANTITY OF SCRAP? WE OFFER SPECIAL PREMIUM RATES FOR BULK LOADS (ABOVE 500KG). CONTACT US DIRECTLY FOR A CUSTOM QUOTE.
            </p>
          </div>
          <Link
            to="/contact"
            className="px-8 py-4 bg-amber-500 text-white rounded-xl font-bold hover:bg-amber-600 transition-all shadow-lg shadow-amber-500/20 flex items-center uppercase whitespace-nowrap"
          >
            GET BULK QUOTE
            <ArrowRight className="ml-2 w-5 h-5" />
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Prices;
