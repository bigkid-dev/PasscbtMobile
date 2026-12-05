"use client";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Check } from "lucide-react";
import Link from "next/link";
import GradientContainer from "../ui/gradient-container";
import GradientBtn from "../ui/gradient-btn";
import { CheckCircle } from "lucide-react";
import { motion } from "framer-motion";

const whyLoveUs = [
  { title: "Client-Centric Approach" },
  { title: "Creativity Meets Strategy" },
  { title: "Transparent Communication" },
  { title: "Commitment to Deadlines" },
  { title: "Long-Term Partnership" },
];

export default function AboutPageContent() {
  return (
    <>
      <GradientContainer classname="bg-background font-roboto text-white pt-64 pb-20 text-center">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl md:text-5xl font-bold">
            The Smartest Minds in Digital
          </h1>
          <p className="mt-4 max-w-3xl mx-auto text-lg text-gray-300">
            We aren't just a creative agency. We are a growth partner for
            ambitious brands who refuse to blend in.
          </p>
        </div>
      </GradientContainer>

      <section>
        <div className="container mx-auto px-8 sm:px-6 lg:px-16">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="space-y-4">
              <motion.h2
                initial={{ y: 50, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.8 }}
                className="text-3xl text-gray-300 font-bold"
              >
                Why We Exist
              </motion.h2>
              <motion.p
                initial={{ y: 50, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.8 }}
                className="text-muted-foreground"
              >
                In a world saturated with digital noise, a great product or
                service is no longer enough. You need a compelling brand story,
                a seamless user experience, and a consistent visual presence to
                capture attention and build loyalty.
              </motion.p>
              <motion.p
                initial={{ y: 50, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.8 }}
                className="text-muted-foreground"
              >
                BYD Creatives was founded to bridge the gap between great ideas
                and exceptional execution. We saw too many businesses with
                incredible potential struggle to connect with their audience
                because their digital presence didn't reflect their true value.
                We're here to change that.
              </motion.p>
            </div>
            <div className="space-y-4">
              <motion.h2
                initial={{ y: 50, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.8 }}
                className="text-3xl text-gray-300 font-bold"
              >
                Our Big Picture
              </motion.h2>
              <motion.p
                initial={{ y: 50, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.8 }}
                className="text-muted-foreground"
              >
                Our vision is to become the leading creative partner for
                businesses aiming for sustainable growth. We believe that
                strategic design and technology are not just expenses but
                investments that yield measurable returns.
              </motion.p>
              <motion.p
                initial={{ y: 50, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.8 }}
                className="text-muted-foreground"
              >
                We aim to create a world where every brand, regardless of size,
                has access to world-class creative solutions that empower them
                to compete, innovate, and thrive.
              </motion.p>
            </div>
          </div>
        </div>
      </section>

      <section>
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <motion.h2
              initial={{ y: 50, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.8 }}
              className="text-3xl md:text-4xl text-gray-300 font-bold"
            >
              Why You'll Love Us
            </motion.h2>
            <motion.p
              initial={{ y: 50, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.8 }}
              className="mt-4 max-w-2xl mx-auto text-muted-foreground"
            >
              We're more than just a vendor; we're an extension of your team.
            </motion.p>
          </div>
          <motion.div
            initial={{ y: 50, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.8 }}
            className="grid sm:grid-cols-2 lg:grid-cols-5 gap-6"
          >
            {whyLoveUs.map((item, index) => (
              <GradientContainer
                key={index}
                classname="text-center shadow-sm rounded-xl"
              >
                <CardHeader>
                  <div className="mx-auto bg-secondary/10 text-secondary p-3 rounded-full w-fit">
                    <CheckCircle className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                  </div>
                  <CardTitle className="pt-2 text-lg text-gray-200">
                    {item.title}
                  </CardTitle>
                </CardHeader>
              </GradientContainer>
            ))}
          </motion.div>
        </div>
      </section>

      <section className="text-center">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <motion.h2
            initial={{ y: 50, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.8 }}
            className="text-3xl md:text-4xl text-gray-300 font-bold"
          >
            Our Promise
          </motion.h2>
          <motion.p
            initial={{ y: 50, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.8 }}
            className="mt-4 max-w-3xl mx-auto text-muted-foreground"
          >
            We promise to treat your vision as our own. We commit to delivering
            creative solutions that are not only beautiful but also
            strategically sound and performance-driven. With BYD Creatives, you
            get a partner dedicated to your success, every step of the way.
          </motion.p>
        </div>
      </section>

      <section className="bg-primary">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl text-gray-300 font-bold font-roboto tracking-tight sm:text-5xl md:text-6xl">
            Ready to Elevate Your Brand?
          </h2>
          <p className="mt-4 max-w-xl mx-auto text-muted-foreground">
            Let's build something exceptional together.
          </p>
          <div className="mt-8">
            <GradientBtn text="Get Started Today" link="/contact"></GradientBtn>
          </div>
        </div>
      </section>
    </>
  );
}
