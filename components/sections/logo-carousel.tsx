import Image from "next/image";

const logos = [
  // { name: "logo1", src: "/logos/logo1.png" },
  { name: "logo2", src: "/logos/logo2.png" },
  { name: "logo3", src: "/logos/logo3.png" },
  { name: "logo4", src: "/logos/logo4.png" },
  { name: "logo5", src: "/logos/logo5.png" },
  { name: "logo6", src: "/logos/logo6.png" },
  { name: "logo7", src: "/logos/logo7.png" },
  { name: "logo8", src: "/logos/logo8.png" },
  { name: "logo9", src: "/logos/logo9.png" },
  { name: "logo10", src: "/logos/logo10.png" },
  { name: "logo11", src: "/logos/logo11.png" },
  { name: "logo12", src: "/logos/logo12.png" },
  { name: "logo13", src: "/logos/logo13.png" },
  { name: "logo14", src: "/logos/logo14.png" },
  { name: "logo15", src: "/logos/logo15.png" },
  { name: "logo16", src: "/logos/logo16.png" },
  { name: "logo17", src: "/logos/logo17.png" },
  { name: "logo18", src: "/logos/logo18.png" },
  { name: "logo19", src: "/logos/logo19.png" },
  { name: "logo20", src: "/logos/logo20.png" },
];

export default function LogoCarousel() {
  const allLogos = [...logos, ...logos];

  return (
    <div className="bg-background py-12 overflow-hidden">
      <div className="flex flex-nowrap w-max animate-infinite-scroll">
        {allLogos.map((logo, index) => (
          <div
            key={`${logo.name}-${index}`}
            className="w-40 sm:w-48 md:w-32 h-40 sm:h-48 md:h-32 lg:h-40 xl:h-48 lg:w-40 xl:w-40 flex-shrink-0 flex items-center justify-center"
          >
            <div className="relative h-full w-full">
              <Image
                src={logo.src}
                alt={logo.name}
                fill
                className="object-contain object-center"
                unoptimized
                loading="lazy"
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
