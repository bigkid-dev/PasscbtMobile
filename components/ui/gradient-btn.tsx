"use client"

import { Button } from "./button";
import Link from "next/link";
import { motion, scale } from "framer-motion";

const GradientBtn = ({ link, text }: { link: string; text: string }) => {
  return (
    <Button
      asChild
      size="lg"
      variant="secondary"
      className="gradient-btn rounded-full border-2 font-bold bg-primary text-gray-300 hover:bg-tertiary hover:text-white border-primary"
    >
      <Link href={`${link}`}>{text}</Link>
    </Button>
  );
};

export default GradientBtn;

export const IconGradientBtn = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  return (
    <motion.div
      whileHover={{ scale: 1.2 }}
      transition={{ duration: 0.2 }}
      className="gradient-container p-4 rounded-full border-2 font-bold text-gray-300 border-primary"
    >
      {children}
    </motion.div>
  );
};
