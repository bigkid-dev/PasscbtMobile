"use client";
import Image from "next/image";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import  { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogTrigger } from "../ui/dialog";
import GradientContainer from "../ui/gradient-container";
import { motion } from "framer-motion";
import GradientBtn from "../ui/gradient-btn";
import BrandingGrid from "./branding-section";

const portfolioItems = [
  {
    id: "portfolio-1",
    title: "10k Followers",
    category: "Graphics",
    imageUrl: "https://i.ibb.co/5xLPtG6c/10k-Followers.png",
    imageHint: "graphics design",
  },
  {
    id: "portfolio-2",
    title: "December Hangout",
    category: "Graphics",
    imageUrl: "https://i.ibb.co/8Qr3Kk6/December-Hangout2.png",
    imageHint: "event flyer",
  },
  {
    id: "portfolio-3",
    title: "Dodge Car",
    category: "Graphics",
    imageUrl: "https://i.ibb.co/m5tTVrCj/Dodge-Car.png",
    imageHint: "car design",
  },
  {
    id: "portfolio-4",
    title: "EB Flyer Direction",
    category: "Graphics",
    imageUrl: "https://i.ibb.co/ndntd75/EB-Flyer-Direction-Banner.png",
    imageHint: "direction banner",
  },
  {
    id: "portfolio-5",
    title: "Elegance Hiring",
    category: "Graphics",
    imageUrl: "https://i.ibb.co/0ytTXbp8/Elegance-Hiring.png",
    imageHint: "hiring flyer",
  },
  {
    id: "portfolio-6",
    title: "EB Flyer",
    category: "Graphics",
    imageUrl: "https://i.ibb.co/bM3PzP1L/EB-Flyer.png",
    imageHint: "event flyer",
  },
  {
    id: "portfolio-7",
    title: "GGS Flyer",
    category: "Graphics",
    imageUrl: "https://i.ibb.co/fGnqzLFX/GGS-FLYER-2.png",
    imageHint: "flyer design",
  },
  {
    id: "portfolio-8",
    title: "GLC Shop For Free",
    category: "Graphics",
    imageUrl: "https://i.ibb.co/9H309nyq/GLC-Shop-For-Free-2.png",
    imageHint: "shop flyer",
  },
  {
    id: "portfolio-9",
    title: "Lizzys Catering",
    category: "Graphics",
    imageUrl: "https://i.ibb.co/Qvp1fRTR/Lizzy-s-Catering.png",
    imageHint: "catering design",
  },
  {
    id: "portfolio-10",
    title: "GSWP Flyer Design",
    category: "Graphics",
    imageUrl: "https://i.ibb.co/JWSDS1T3/GSWP-Flyer-Design-2.png",
    imageHint: "event design",
  },
  {
    id: "portfolio-11",
    title: "Movie Wednesday Seat",
    category: "Graphics",
    imageUrl: "https://i.ibb.co/6735Zs4W/Movie-Wednesday-Seat.png",
    imageHint: "movie event",
  },
  {
    id: "portfolio-12",
    title: "Movie Night Print",
    category: "Graphics",
    imageUrl: "https://i.ibb.co/LhX4BhQY/Movie-Night-Print.png",
    imageHint: "movie design",
  },
  {
    id: "portfolio-13",
    title: "Picnic Hangout",
    category: "Graphics",
    imageUrl: "https://i.ibb.co/1GjCgmFL/Picnic-Hangout.png",
    imageHint: "event hangout",
  },
  {
    id: "portfolio-14",
    title: "PR Wedding Anniversary",
    category: "Graphics",
    imageUrl: "https://i.ibb.co/WWkyztKV/PR-PG-Wedding-Anniversary.png",
    imageHint: "anniversary design",
  },
  {
    id: "portfolio-15",
    title: "VE Good Rates",
    category: "Graphics",
    imageUrl: "https://i.ibb.co/dwy5NWNN/VE-Good-rates.png",
    imageHint: "rates design",
  },
  {
    id: "portfolio-16",
    title: "The A Student",
    category: "Graphics",
    imageUrl: "https://i.ibb.co/xKP9vL3J/The-A-Student-New.png",
    imageHint: "educational design",
  },
  {
    id: "portfolio-17",
    title: "VE Testimonial",
    category: "Graphics",
    imageUrl: "https://i.ibb.co/RTHcwMpt/VE-Testimonial.png",
    imageHint: "testimonial design",
  },
  {
    id: "portfolio-18",
    title: "Best",
    category: "Graphics",
    imageUrl: "https://i.ibb.co/jvjzjJxS/Best.png",
    imageHint: "best design",
  },
  {
    id: "portfolio-19",
    title: "Brand Go To",
    category: "Websites",
    imageUrl: "https://i.ibb.co/Wv4cSBM2/brandgoto-com.png",
    imageHint: "marketing website",
    link: "https://www.brandgoto.com",
  },
  {
    id: "portfolio-22",
    title: "Charis Legal Practice",
    category: "Websites",
    imageUrl: "https://i.ibb.co/Kpj9Bh3k/BYD-Creatives-10-1.jpg",
    imageHint: "legal website",
    link: "https://www.charislegalpractice.com.ng",
  },
  {
    id: "portfolio-23",
    title: "Stage Fusion Gear",
    category: "Websites",
    imageUrl: "https://i.ibb.co/TxCLDG7y/BYD-Creatives-8.jpg",
    imageHint: "ecommerce website",
    link: "https://www.stagefusiongear.com",
  },
  {
    id: "portfolio-24",
    title: "Food Locker",
    category: "Websites",
    imageUrl: "https://i.ibb.co/d0PYgp82/BYD-Creatives-7.jpg",
    imageHint: "food delivery website",
    link: "https://www.foodlocker.com.ng",
  },
  {
    id: "portfolio-20",
    title: "DRD Health",
    category: "Videos",
    videoId: "1138061066",
    imageHint: "health video",
    imageUrl: "https://i.ibb.co/6RBcjNPr/BYD-Creatives-11-1.jpg",
  },
  {
    id: "portfolio-21",
    title: "Promotional Video",
    category: "Videos",
    videoId: "1138061589",
    imageHint: "promo video",
    imageUrl: "https://i.ibb.co/xpnHM3M/BYD-Creatives-12.jpg",
  },
  {
    id: "portfolio-25",
    title: "Event Highlight",
    category: "Videos",
    videoId: "1138397748",
    imageHint: "event highlight",
    imageUrl: "https://i.ibb.co/zVQCNJd0/BYD-Creatives-13-1.jpg",
  },
];

function YouTubePlayIcon() {
  return (
    <svg
      width="68"
      height="48"
      viewBox="0 0 68 48"
      className="h-12 w-auto transition-opacity duration-300"
    >
      <path
        d="M66.52,7.74c-0.78-2.93-2.49-5.41-5.42-6.19C55.79,.13,34,0,34,0S12.21,.13,6.9,1.55 C3.97,2.33,2.27,4.81,1.48,7.74C0.06,13.05,0,24,0,24s0.06,10.95,1.48,16.26c0.78,2.93,2.49,5.41,5.42,6.19 C12.21,47.87,34,48,34,48s21.79-0.13,27.1-1.55c2.93-0.78,4.64-3.26,5.42-6.19C67.94,34.95,68,24,68,24S67.94,13.05,66.52,7.74z"
        fill="#f00"
      ></path>
      <path d="M 45,24 27,14 27,34" fill="#fff"></path>
    </svg>
  );
}

const PortfolioGrid = ({
  filter,
}: {
  filter: "All" | "Graphics" | "Websites" | "Videos" | "branding";
}) => {
  const filteredItems =
    filter === "All"
      ? portfolioItems
      : portfolioItems.filter((item) => item.category === filter);

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 masonry-grid">
      {filteredItems.map((item) => {
        if (item.category === "Videos") {
          return (
            <Dialog key={item.id}>
              <DialogTrigger asChild>
                <Card className="group bg-black overflow-hidden shadow-sm rounded-xl border-none break-inside-avoid cursor-pointer">
                  <CardContent className="p-0 relative">
                    <Image
                      src={item.imageUrl}
                      alt={item.title}
                      width={600}
                      height={400}
                      className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-105"
                      data-ai-hint={item.imageHint}
                    />
                    <div className="absolute inset-0 bg-black/40 transition-all duration-300 flex items-center justify-center">
                      <div className="group-hover:scale-110 active:scale-95 transition-transform duration-200">
                        <YouTubePlayIcon />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </DialogTrigger>
              <DialogContent className="max-w-4xl p-0 border-0">
                <div className="aspect-video">
                  <iframe
                    src={`https://player.vimeo.com/video/${item.videoId}?autoplay=1`}
                    width="100%"
                    height="100%"
                    allow="autoplay; fullscreen; picture-in-picture"
                    allowFullScreen
                    className="rounded-lg"
                  ></iframe>
                </div>
              </DialogContent>
            </Dialog>
          );
        }
        return (
          <Card
            key={item.id}
            className="group bg-black overflow-hidden shadow-sm rounded-xl border-none break-inside-avoid"
          >
            <CardContent className="p-0 relative">
              <Image
                src={item.imageUrl}
                alt={item.title}
                width={600}
                height={400}
                className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-105"
                data-ai-hint={item.imageHint}
              />
              {item.link && (
                <a
                  href={item.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="absolute inset-0 bg-black/0 group-hover:bg-black/50 transition-all duration-300 flex items-center justify-center"
                >
                  <span className="text-white font-semibold opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    Visit Site
                  </span>
                </a>
              )}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
};

export default function PortfolioPageContent() {
  const [activeTab, setActiveTab] = useState("All");

  useEffect(() => {
    const hash = window.location.hash.substring(1);
    const validTabs = ["All", "Graphics", "Websites", "Videos"];
    // Capitalize first letter to match tab values
    const sanitizedHash = hash.charAt(0).toUpperCase() + hash.slice(1);

    if (validTabs.includes(sanitizedHash)) {
      setActiveTab(sanitizedHash);
    } else if (hash === "videos") {
      // Handle lowercase 'videos' from the URL
      setActiveTab("Videos");
    }
  }, []);

  return (
    <>
      <GradientContainer classname="bg-background text-white pt-64 pb-20 text-center">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl md:text-5xl font-bold">
            Our Work Speaks for Itself
          </h1>
          <p className="mt-4 max-w-3xl mx-auto text-lg text-gray-300">
            We are passionate about helping brands shine in the digital
            landscape. Explore a selection of projects that showcase our
            commitment to quality, creativity, and results.
          </p>
        </div>
      </GradientContainer>

      <section>
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <Tabs
            value={activeTab}
            onValueChange={setActiveTab}
            className="w-full"
          >
            <TabsList className="grid bg-primary w-full grid-cols-5 max-w-lg mx-auto">
              <TabsTrigger value="All">All</TabsTrigger>
              <TabsTrigger value="Graphics">Graphics</TabsTrigger>
              <TabsTrigger value="Websites">Websites</TabsTrigger>
              <TabsTrigger value="Videos">Videos</TabsTrigger>
              <TabsTrigger value="Branding">Branding</TabsTrigger>
            </TabsList>
            <TabsContent value="All" className="mt-12">
              <PortfolioGrid filter="All" />
            </TabsContent>
            <TabsContent value="Graphics" className="mt-12">
              <PortfolioGrid filter="Graphics" />
            </TabsContent>
            <TabsContent value="Websites" className="mt-12">
              <PortfolioGrid filter="Websites" />
            </TabsContent>
            <TabsContent value="Videos" className="mt-12">
              <PortfolioGrid filter="Videos" />
            </TabsContent>
            <TabsContent value="Branding" className="mt-12">
              <BrandingGrid />
            </TabsContent>
          </Tabs>
        </div>
      </section>
      <section className="bg-primary">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl text-gray-300 font-bold font-roboto tracking-tight sm:text-5xl md:text-6xl">
            Have a Project in Mind?
          </h2>
          <p className="mt-4 max-w-xl mx-auto text-muted-foreground">
            Let’s collaborate to create something your audience will love.
          </p>
          <div className="mt-8">
            <GradientBtn text="Let's Talk" link="/contact"></GradientBtn>
          </div>
        </div>
      </section>
    </>
  );
}
