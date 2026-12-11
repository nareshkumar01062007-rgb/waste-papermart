import React, { createContext, useContext, useState, useEffect } from 'react';
import { MATERIALS } from '../constants';

export interface ContactDetails {
  address: string;
  phone: string;
  email: string;
  workingHours: string;
  whatsappNumber: string;
  mapEmbedUrl: string;
  serviceAreas: string[];
  // Site Content
  homeHeroTitle: string;
  homeHeroSubtitle: string;
  aboutTitle: string;
  aboutSubtitle: string;
  aboutStoryTitle: string;
  aboutStoryContent1: string;
  aboutStoryContent2: string;
  // Home Page Sections
  homeBusinessTitle: string;
  homeBusinessContent: string;
  homeHowItWorksSubtitle: string;
}

export interface GalleryImage {
  id: string;
  url: string;
  caption: string;
}

interface ContactContextType {
  details: ContactDetails;
  updateDetails: (newDetails: ContactDetails) => void;
  isAdmin: boolean;
  setIsAdmin: (isAdmin: boolean) => void;
  materials: any[];
  updateMaterials: (newMaterials: any[]) => void;
  gallery: GalleryImage[];
  updateGallery: (newGallery: GalleryImage[]) => void;
  lastUpdated: string;
}

const defaultDetails: ContactDetails = {
  address: 'SINGANNA CHETTY STREET, PUDUPET, CHENNAI (NEAR ABC ELECTRONICS)',
  phone: '+91 97909 91956',
  email: 'info@rhwaste.com',
  workingHours: 'MON - SAT: 9 AM - 8 PM',
  whatsappNumber: '8148275107',
  mapEmbedUrl: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3886.438596464879!2d80.2605!3d13.07!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3a52660000000000%3A0x0!2zMTPCsDA0JzEyLjAiTiA4MMKwMTUnMzcuOCJF!5e0!3m2!1sen!2sin!4v1600000000000!5m2!1sen!2sin',
  serviceAreas: ['PUDUPET', 'T. NAGAR', 'MYLAPORE', 'ADYAR', 'ANNA NAGAR', 'VELACHERY', 'TAMBARAM', 'GUINDY'],
  homeHeroTitle: 'TURN YOUR SCRAP INTO VALUE',
  homeHeroSubtitle: 'R. H WASTE PAPER MART BUYS ALL KINDS OF SCRAP MATERIALS AT THE BEST MARKET RATES. FROM WASTE PAPER TO ELECTRONIC ITEMS, WE RECYCLE IT ALL.',
  aboutTitle: 'ABOUT R. H WASTE PAPER MART',
  aboutSubtitle: 'A SIMPLE AND TRUSTWORTHY SHOP FOR ALL YOUR SCRAP AND RECYCLING NEEDS IN CHENNAI.',
  aboutStoryTitle: 'SIMPLE, HONEST, AND LOCAL',
  aboutStoryContent1: 'R. H WASTE PAPER MART IS A LOCAL SCRAP SHOP LOCATED IN THE HEART OF PUDUPET, CHENNAI. WE STARTED WITH A SIMPLE GOAL: TO PROVIDE A RELIABLE PLACE FOR PEOPLE AND SMALL BUSINESSES TO SELL THEIR WASTE MATERIALS AT FAIR PRICES.',
  aboutStoryContent2: "WE DON'T MAKE BIG CLAIMS. WE JUST FOCUS ON DOING OUR JOB WELL—WEIGHING YOUR SCRAP ACCURATELY AND PAYING YOU THE MARKET RATE ON THE SPOT. WHETHER YOU HAVE A FEW OLD NEWSPAPERS OR A LARGE LOAD OF METAL SCRAP, WE TREAT EVERY CUSTOMER WITH THE SAME RESPECT AND HONESTY.",
  homeBusinessTitle: 'TAILORED RECYCLING SOLUTIONS FOR YOUR BUSINESS',
  homeBusinessContent: 'WE PROVIDE SPECIALIZED SERVICES FOR SMALL COMPANIES, RETAIL SHOPS, AND INDUSTRIAL UNITS. OUR GOAL IS TO MAKE WASTE MANAGEMENT PROFITABLE FOR YOU.',
  homeHowItWorksSubtitle: 'SELL YOUR SCRAP IN 4 SIMPLE STEPS',
};

const ContactContext = createContext<ContactContextType | undefined>(undefined);

export const ContactProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [details, setDetails] = useState<ContactDetails>(() => {
    const saved = localStorage.getItem('rh_contact_details');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return { ...defaultDetails, ...parsed };
      } catch (e) {
        return defaultDetails;
      }
    }
    return defaultDetails;
  });

  const [materials, setMaterials] = useState<any[]>(() => {
    const saved = localStorage.getItem('rh_materials');
    return saved ? JSON.parse(saved) : MATERIALS;
  });

  const [gallery, setGallery] = useState<GalleryImage[]>(() => {
    const saved = localStorage.getItem('rh_gallery');
    const initialGallery = [
      { id: '1', url: 'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&q=80', caption: 'OUR SHOP FRONT' },
      { id: '2', url: 'https://images.unsplash.com/photo-1591193686104-fddba4d0ee02?auto=format&fit=crop&q=80', caption: 'METAL SCRAP COLLECTION' },
      { id: '3', url: 'https://images.unsplash.com/photo-1605600611284-195205ef9162?auto=format&fit=crop&q=80', caption: 'PAPER RECYCLING' },
      { id: '4', url: 'https://images.unsplash.com/photo-1516387933901-8261448077d8?auto=format&fit=crop&q=80', caption: 'ELECTRONIC WASTE' },
      { id: '5', url: 'https://images.unsplash.com/photo-1558611848-73f7eb4001a1?auto=format&fit=crop&q=80', caption: 'IRON SCRAP YARD' },
      { id: '6', url: 'https://images.unsplash.com/photo-1603800322339-7b5ba4a409ef?auto=format&fit=crop&q=80', caption: 'CARTON BUNDLES' },
    ];
    return saved ? JSON.parse(saved) : initialGallery;
  });

  const [isAdmin, setIsAdmin] = useState(() => {
    return localStorage.getItem('rh_admin_mode') === 'true';
  });

  const [lastUpdated, setLastUpdated] = useState(() => {
    return localStorage.getItem('rh_last_updated') || new Date().toISOString();
  });

  useEffect(() => {
    localStorage.setItem('rh_contact_details', JSON.stringify(details));
  }, [details]);

  useEffect(() => {
    localStorage.setItem('rh_materials', JSON.stringify(materials));
  }, [materials]);

  useEffect(() => {
    localStorage.setItem('rh_gallery', JSON.stringify(gallery));
  }, [gallery]);

  useEffect(() => {
    localStorage.setItem('rh_admin_mode', isAdmin.toString());
  }, [isAdmin]);

  useEffect(() => {
    localStorage.setItem('rh_last_updated', lastUpdated);
  }, [lastUpdated]);

  const updateDetails = (newDetails: ContactDetails) => {
    setDetails(newDetails);
  };

  const updateMaterials = (newMaterials: any[]) => {
    setMaterials(newMaterials);
    setLastUpdated(new Date().toISOString());
  };

  const updateGallery = (newGallery: GalleryImage[]) => {
    setGallery(newGallery);
  };

  return (
    <ContactContext.Provider value={{ details, updateDetails, isAdmin, setIsAdmin, materials, updateMaterials, gallery, updateGallery, lastUpdated }}>
      {children}
    </ContactContext.Provider>
  );
};

export const useContact = () => {
  const context = useContext(ContactContext);
  if (context === undefined) {
    throw new Error('useContact must be used within a ContactProvider');
  }
  return context;
};
