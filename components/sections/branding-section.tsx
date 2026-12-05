// brandingItems.ts
"use client";
import Image from "next/image";
import { motion, Variants  } from "framer-motion";

export const brandingItems = [
  {
    id: 1,
    name: "Been Brew",
    images: [
      "/branding/BeenBrew/1.png",
      "/branding/BeenBrew/2.png",
      "/branding/BeenBrew/3.png",
      "/branding/BeenBrew/4.png",
      "/branding/BeenBrew/5.png",
      "/branding/BeenBrew/6.png",
      "/branding/BeenBrew/7.png",
      "/branding/BeenBrew/8.png",
    ],
  },
  {
    id: 2,
    name: "Orla Drives",
    images: [
      "/branding/OrlaDrives/1.png",
      "/branding/OrlaDrives/2.png",
      "/branding/OrlaDrives/3.png",
      "/branding/OrlaDrives/4.png",
      "/branding/OrlaDrives/5.png",
      "/branding/OrlaDrives/6.png",
    ],
  },
  {
    id: 3,
    name: "Soflux",
    images: [
      "/branding/Soflux/1.png",
      "/branding/Soflux/2.png",
      "/branding/Soflux/3.png",
      "/branding/Soflux/4.png",
      "/branding/Soflux/5.png",
      "/branding/Soflux/6.png",
      "/branding/Soflux/7.png",
      "/branding/Soflux/8.png",
    ],
  },
  {
    id: 4,
    name: "Hairfritin Jay",
    images: [
      "/branding/HairfritinJay/1.png",
      "/branding/HairfritinJay/2.png",
      "/branding/HairfritinJay/3.png",
      "/branding/HairfritinJay/4.png",
      "/branding/HairfritinJay/5.png",
      "/branding/HairfritinJay/6.png",
      "/branding/HairfritinJay/7.png",
      "/branding/HairfritinJay/8.png",
      "/branding/HairfritinJay/9.png",
      "/branding/HairfritinJay/10.png",
      "/branding/HairfritinJay/11.png",
      "/branding/HairfritinJay/12.png",
      "/branding/HairfritinJay/13.png",
    ],
  },
];

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: i * 0.05,
      duration: 0.5,
      ease: "easeOut",
    },
  }),
};

const BrandingGrid = () => {
  return (
    <div className="space-y-24">
      <div className="text-center animate-fade-in pt-8">
        <motion.div
          initial={{ y: 50, opacity: 0 }} // Initial state: 50px down and invisible
          whileInView={{ y: 0, opacity: 1 }} // Final state: moves up to 0px and becomes visible
          transition={{ duration: 1 }} // Transition duration
          className="text-4xl font-bold"
        >
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl text-white">
            Brands we have worked with
          </h2>
        </motion.div>
        <motion.h1
          initial={{ y: 50, opacity: 0 }} // Initial state: 50px down and invisible
          whileInView={{ y: 0, opacity: 1 }} // Final state: moves up to 0px and becomes visible
          transition={{ duration: 1 }} // Transition duration
          className="text-4xl font-bold"
        >
          <p className="mt-4 max-w-2xl font-roboto mx-auto text-lg text-gray-300">
            We don’t just make things look good — we build brands that feel
            intentional, consistent, and memorable. Our branding work goes
            beyond logos. We shape how a brand shows up, speaks, and connects
            with its audience across every touchpoint — digital and physical.
            From early-stage startups to growing businesses, we help define
            identities that are clear, confident, and built to scale.
          </p>
        </motion.h1>
      </div>
      {brandingItems.map((brand) => (
        <section key={brand.id} className="space-y-8 pt-8">
          {/* Brand header */}
          <div className="sticky top-10 z-10 bg-background/80 backdrop-blur">
            <h3 className="text-2xl font-roboto text-gray-300 md:text-3xl font-bold">
              {brand.name}
            </h3>
          </div>

          {/* Masonry */}
          <div className="columns-1 sm:columns-2 lg:columns-3 gap-4">
            {brand.images.map((img, index) => (
              <motion.div
                key={index}
                className="mb-4 break-inside-avoid overflow-hidden rounded-2xl bg-black"
                variants={fadeUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-50px" }}
                custom={index}
              >
                <Image
                  src={img}
                  alt={`${brand.name} branding ${index + 1}`}
                  width={600}
                  height={800}
                  className="w-full h-auto object-cover transition-transform duration-500 hover:scale-105"
                />
              </motion.div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
};

export default BrandingGrid;
