import React from 'react';
import { Package, Search } from 'lucide-react';
import { useContact } from '../context/ContactContext';
import { motion } from 'motion/react';

const Materials = () => {
  const { materials } = useContact();
  const [searchTerm, setSearchTerm] = React.useState('');

  const filteredMaterials = materials.filter((m: any) => 
    m.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex flex-col w-full space-y-16 pb-24">
      {/* Header */}
      <section className="bg-slate-50 py-20 border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-8">
          <h1 className="text-4xl md:text-6xl font-extrabold text-slate-900 uppercase tracking-tight">MATERIALS WE BUY</h1>
          <p className="text-slate-600 max-w-2xl mx-auto text-lg uppercase">
            WE ACCEPT A WIDE VARIETY OF SCRAP MATERIALS. IF YOU HAVE SOMETHING NOT LISTED HERE, FEEL FREE TO CONTACT US.
          </p>
          
          <div className="max-w-xl mx-auto relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
            <input
              type="text"
              placeholder="SEARCH MATERIALS (E.G. COPPER, PAPER)..."
              className="w-full pl-12 pr-6 py-4 rounded-2xl border border-slate-200 outline-none focus:ring-2 focus:ring-primary transition-all uppercase text-sm font-medium"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </section>

      {/* Materials Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {filteredMaterials.map((material: any, index: number) => (
            <motion.div
              key={material.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.05 }}
              className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden flex flex-col card-hover"
            >
              <div className="h-48 w-full overflow-hidden bg-slate-100 relative group">
                {material.image ? (
                  <img 
                    src={material.image} 
                    alt={material.name} 
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" 
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-300">
                    <Package className="w-12 h-12" />
                  </div>
                )}
                <div className="absolute top-4 right-4">
                  <span className="px-3 py-1 rounded-full bg-white/90 backdrop-blur-sm text-slate-600 text-[10px] font-bold uppercase tracking-wider shadow-sm">
                    {material.category}
                  </span>
                </div>
              </div>
              <div className="p-6 flex flex-col items-center text-center flex-1">
                <h3 className="text-xl font-bold text-slate-900 mb-3 uppercase">{material.name}</h3>
                <p className="text-slate-600 text-sm leading-relaxed mb-4 uppercase">{material.description}</p>
                <div className="mt-auto w-full pt-4 border-t border-slate-100">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">ESTIMATED RATE</span>
                    <span className="text-xl font-extrabold text-primary">₹{material.defaultPrice}/KG</span>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
        
        {filteredMaterials.length === 0 && (
          <div className="text-center py-24 space-y-4">
            <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-400">
              <Search className="w-10 h-10" />
            </div>
            <p className="text-slate-500 font-bold uppercase">NO MATERIALS FOUND MATCHING YOUR SEARCH</p>
            <button 
              onClick={() => setSearchTerm('')}
              className="text-primary font-bold hover:underline uppercase"
            >
              CLEAR SEARCH
            </button>
          </div>
        )}
      </section>
    </div>
  );
};

export default Materials;
