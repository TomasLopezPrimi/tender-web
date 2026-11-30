'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { Search } from 'lucide-react';

interface ProductGalleryProps {
  images: string[];
  title: string;
}

export default function ProductGallery({ images, title }: ProductGalleryProps) {
  const [activeImage, setActiveImage] = useState(images[0]);

  // Resetear la imagen activa al navegar a otro producto (cambia el array).
  useEffect(() => {
    setActiveImage(images[0]);
  }, [images]);

  return (
    <div className="min-w-0 mb-6 lg:mb-0 lg:col-span-7 flex flex-col gap-3 lg:gap-6">
      <div className="relative aspect-[4/3] w-full bg-(--tender-gray-bg) rounded-xl overflow-hidden border border-gray-100 group cursor-zoom-in">
        <Image src={activeImage} alt={title} fill className="object-cover transition-transform duration-700 group-hover:scale-105" priority />
        <div className="absolute top-5 right-5 bg-white/80 backdrop-blur-md p-3 rounded-full shadow-sm text-(--tender-navy)">
          <Search size={20} />
        </div>
      </div>
      <div className="flex gap-2 overflow-x-auto pb-1 lg:grid lg:grid-cols-5 lg:gap-3 lg:overflow-visible lg:pb-0">
        {images.map((img, index) => (
          <button key={index} type="button" onClick={() => setActiveImage(img)}
            aria-label={`Ver imagen ${index + 1} de ${title}`} aria-pressed={activeImage === img}
            className={`relative w-16 shrink-0 aspect-square lg:w-auto rounded-lg overflow-hidden border-2 transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--tender-cyan) ${activeImage === img ? 'border-(--tender-cyan) scale-95' : 'border-transparent opacity-60 hover:opacity-100'}`}
          >
            <Image src={img} alt="Thumbnail" fill className="object-cover" />
          </button>
        ))}
      </div>
    </div>
  );
}
