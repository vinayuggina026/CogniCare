import { StaticImageData } from 'next/image';
import img1 from '@/images/img1.jpg';
import img2 from '@/images/img2.jpg';
import img3 from '@/images/img3.jpg';

export type LocalImage = {
  id: string;
  description: string;
  src: StaticImageData;
};

export const localImages: LocalImage[] = [
  {
    id: 'park-scene',
    description: 'A vibrant park with people walking dogs, a couple having a picnic on a blanket, and children playing near a fountain on a sunny day.',
    src: img1,
  },
  {
    id: 'kitchen-scene',
    description: 'A detailed kitchen scene where two children are on stools, trying to get cookies from a jar on a high shelf. Their mother is washing dishes with her back turned, unaware. A plate has fallen and is on the floor.',
    src: img2,
  },
  {
    id: 'living-room-scene',
    description: 'A cozy living room with a family interacting. A father is reading a book to his daughter on the sofa, while a son plays with toy blocks on the floor. A cat is sleeping on the arm of the chair.',
    src: img3,
  }
];
