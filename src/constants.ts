import { 
  FileText, 
  Trash2, 
  Cpu, 
  Zap, 
  Anvil, 
  Gem, 
  Coins, 
  Package,
  ImageIcon as PhotoIcon
} from 'lucide-react';

export const ICON_MAP: Record<string, any> = {
  'file-text': FileText,
  'trash-2': Trash2,
  'cpu': Cpu,
  'zap': Zap,
  'anvil': Anvil,
  'gem': Gem,
  'coins': Coins,
  'package': Package,
  'photo': PhotoIcon
};

export interface Material {
  id: string;
  name: string;
  description: string;
  iconName: string;
  category: string;
  defaultPrice: number;
  image?: string;
}

export const MATERIALS: Material[] = [
  {
    id: 'carton',
    name: 'CARTON / WASTE PAPER',
    description: 'OLD CARDBOARD BOXES, NEWSPAPERS, AND OFFICE WASTE PAPER.',
    iconName: 'file-text',
    category: 'PAPER',
    defaultPrice: 12,
    image: 'https://images.unsplash.com/photo-1603800322339-7b5ba4a409ef?auto=format&fit=crop&q=80&w=800',
  },
  {
    id: 'iron',
    name: 'IRON SCRAP',
    description: 'HEAVY MELTING SCRAP, CAST IRON, AND STRUCTURAL STEEL.',
    iconName: 'anvil',
    category: 'METAL',
    defaultPrice: 35,
    image: 'https://images.unsplash.com/photo-1558611848-73f7eb4001a1?auto=format&fit=crop&q=80&w=800',
  },
  {
    id: 'steel',
    name: 'STEEL',
    description: 'STAINLESS STEEL UTENSILS, PIPES, AND INDUSTRIAL SCRAP.',
    iconName: 'zap',
    category: 'METAL',
    defaultPrice: 45,
    image: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&q=80&w=800',
  },
  {
    id: 'copper',
    name: 'COPPER',
    description: 'COPPER WIRES, PIPES, AND ELECTRICAL COMPONENTS.',
    iconName: 'coins',
    category: 'METAL',
    defaultPrice: 650,
    image: 'https://images.unsplash.com/photo-1581092160562-40aa08e78837?auto=format&fit=crop&q=80&w=800',
  },
  {
    id: 'brass',
    name: 'BRASS',
    description: 'BRASS FITTINGS, VALVES, AND DECORATIVE ITEMS.',
    iconName: 'gem',
    category: 'METAL',
    defaultPrice: 420,
    image: 'https://images.unsplash.com/photo-1621360841013-c7683c659ec6?auto=format&fit=crop&q=80&w=800',
  },
  {
    id: 'electronics',
    name: 'ELECTRONIC ITEMS',
    description: 'OLD COMPUTERS, MOTHERBOARDS, AND ELECTRONIC WASTE.',
    iconName: 'cpu',
    category: 'E-WASTE',
    defaultPrice: 80,
    image: 'https://images.unsplash.com/photo-1550009158-9ebf69173e03?auto=format&fit=crop&q=80&w=800',
  },
  {
    id: 'aluminum',
    name: 'ALUMINUM',
    description: 'ALUMINUM CANS, SHEETS, AND WINDOW FRAMES.',
    iconName: 'package',
    category: 'METAL',
    defaultPrice: 140,
    image: 'https://images.unsplash.com/photo-1591193686104-fddba4d0ee02?auto=format&fit=crop&q=80&w=800',
  },
  {
    id: 'general',
    name: 'GENERAL SCRAP',
    description: 'OTHER MIXED RECYCLABLE MATERIALS AND HOUSEHOLD SCRAP.',
    iconName: 'trash-2',
    category: 'MIXED',
    defaultPrice: 15,
    image: 'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&q=80&w=800',
  },
];
