import { Card, CardContent } from "@/components/ui/card";
import Image from "next/image";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import GradientContainer from "../ui/gradient-container";

const testimonials = [
  {
    id: "testimonial-1",
    name: "Sofia Ogogo",
    title: "CEO Soflux",
    quote:
      "I absolutely love the works I get from BYD Creatives! The creativity, the attention to detail, and the way the team understand exactly what I need without me saying much, it’s truly amazing. Keep up the incredible work!",
    imageUrl: "/img/sophia.jpg",
  },
  {
    id: "testimonial-2",
    name: "Babatunde Adeyemo",
    title: "Founder Ecorise Construction Company LTD",
    quote:
      "Their speed, professionalism, and creativity are unmatched. Highly recommended.",
    imageUrl: "/img/deyemo.png",
  },
  {
    id: "testimonial-3",
    name: "Rita Ijeoma",
    title: "Creative Director RCC",
    quote:
      "Our videos now look clean, modern, and professional — exactly what we needed for marketing.",
    imageUrl: "https://i.ibb.co/CcGgQtc/BYD-Creatives-2.jpg",
  },
];

export default function TestimonialsSection() {
  return (
    <section id="testimonials">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl text-gray-200">
            What Our Clients Say
          </h2>
          <p className="mt-4 max-w-2xl mx-auto text-lg text-muted-foreground">
            We're proud to have partnered with amazing brands. Here's what they
            think of our work.
          </p>
        </div>

        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((testimonial) => {
            const image = PlaceHolderImages.find(
              (p) => p.id === testimonial.id
            );
            return (
              <GradientContainer
                key={testimonial.id}
                classname="shadow-sm rounded-xl  border-none"
              >
                <CardContent className="flex flex-col items-center justify-center p-8 text-center">
                  {(testimonial.imageUrl || image) && (
                    <Image
                      src={testimonial.imageUrl ?? image?.imageUrl ?? ""}
                      alt={testimonial.name}
                      width={80}
                      height={80}
                      className="rounded-full mb-4"
                      // keep existing data-ai-hint when using placeholder images
                      {...(image ? { "data-ai-hint": image.imageHint } : {})}
                    />
                  )}
                  <p className="text-lg text-gray-200  italic text-foreground/80">
                    "{testimonial.quote}"
                  </p>
                  <div className="mt-4">
                    <p className="font-semibold text-gray-300">
                      {testimonial.name}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {testimonial.title}
                    </p>
                  </div>
                </CardContent>
              </GradientContainer>
            );
          })}
        </div>
      </div>
    </section>
  );
}
