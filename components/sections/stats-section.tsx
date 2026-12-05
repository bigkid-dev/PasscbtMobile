import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import GradientContainer from "../ui/gradient-container";

const stats = [
  { value: "₦20M+", label: "18% off each registered account" },
  { value: "₦8M+", label: "Easy withdrawal" },
  { value: "2500+", label: "Free bonuses" },
  { value: "2M+", label: "Deals and access to other products" },
];

export default function StatsSection() {
  return (
    <section className="bg-background text-white">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="bg-card/50 backdrop-blur-sm  rounded-2xl p-8 md:p-12 grid lg:grid-cols-2 gap-8 items-center">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 animate-fade-in">
            {stats.map((stat, index) => (
              <div
                key={stat.label}
                className="bg-white/5 p-6 rounded-xl border border-white/10 relative overflow-hidden animate-slide-up"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div
                  className="absolute inset-0 z-0 opacity-5"
                  style={{
                    backgroundImage:
                      "repeating-conic-gradient(from 45deg, #fff 0%, #fff 10%, transparent 10%, transparent 50%)",
                    backgroundSize: "20px 20px",
                  }}
                />
                
                <p className="text-gray-300 mt-2 relative z-10">{stat.label}</p>
              </div>
            ))}
          </div>
          <GradientContainer classname="relative h-full min-h-[300px] rounded-xl overflow-hidden p-8 flex flex-col justify-center items-center text-center animate-fade-in delay-200">
            <div className="relative z-10">
              <h3 className="text-3xl md:text-4xl font-bold text-white">
                Got Students?
                <br />
                Partner With Us.
              </h3>
              <Button
                asChild
                variant="secondary"
                size="lg"
                className="mt-6 rounded-full font-bold"
              >
                <Link href="/partner">
                  <p className="text-gray-300 underline">Register as an affiliate</p>
                  <ArrowRight className="h- w-5 text-gray-300" />
                </Link>
              </Button>
            </div>
          </GradientContainer>
        </div>
      </div>
    </section>
  );
}
