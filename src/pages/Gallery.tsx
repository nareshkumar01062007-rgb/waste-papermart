import React from 'react';
import { useContact } from '../context/ContactContext';
import { motion } from 'motion/react';
import { ImageIcon, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';

const Gallery = () => {
  const { gallery, isAdmin } = useContact();

  return (
    <div className="flex flex-col w-full space-y-16 pb-24">
      {/* Header */}
      <section className="bg-slate-900 py-24 text-white text-center space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-4xl mx-auto px-4"
        >
          <h1 className="text-4xl md:text-6xl font-extrabold uppercase tracking-tight">OUR GALLERY</h1>
          <p className="text-slate-400 max-w-2xl mx-auto text-lg uppercase">
            TAKE A LOOK AT OUR SHOP, MATERIALS, AND RECYCLING OPERATIONS.
          </p>
        </motion.div>
      </section>

      {/* Gallery Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {isAdmin && (
          <div className="mb-12 flex justify-end">
            <Link
              to="/admin"
              className="inline-flex items-center px-6 py-3 bg-primary text-white rounded-xl font-bold hover:bg-primary-dark transition-all shadow-lg shadow-primary/20 uppercase text-sm"
            >
              <Plus className="w-5 h-5 mr-2" />
              MANAGE GALLERY
            </Link>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {gallery.map((image, index) => (
            <motion.div
              key={image.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              viewport={{ once: true }}
              className="group relative aspect-square overflow-hidden rounded-[2.5rem] bg-slate-100 shadow-xl"
            >
              <img
                src={image.url}
                alt={image.caption}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-8">
                <p className="text-white font-bold uppercase text-sm tracking-wider">{image.caption}</p>
              </div>
            </motion.div>
          ))}
        </div>

        {gallery.length === 0 && (
          <div className="text-center py-32 space-y-6 bg-slate-50 rounded-[3rem] border-2 border-dashed border-slate-200">
            <div className="w-20 h-20 bg-white rounded-3xl flex items-center justify-center mx-auto text-slate-300 shadow-sm">
              <ImageIcon className="w-10 h-10" />
            </div>
            <div className="space-y-2">
              <p className="text-slate-500 font-bold uppercase">NO IMAGES IN THE GALLERY YET</p>
              {isAdmin && (
                <Link to="/admin" className="text-primary font-bold hover:underline uppercase text-sm">
                  ADD YOUR FIRST PHOTO
                </Link>
              )}
            </div>
          </div>
        )}
      </section>
    </div>
  );
};

export default Gallery;
