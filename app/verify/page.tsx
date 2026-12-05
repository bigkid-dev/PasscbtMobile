"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import GradientContainer from "@/components/ui/gradient-container";
import { Suspense } from "react";
import { SectionLoader } from "@/components/dashboard/Preloader";

function Verify() {
  const [verified, setVerified] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const reference = searchParams.get("reference");
    // const reference =
    //   ref && ref.startsWith("/") && !ref.startsWith("//") && !ref.includes(":")
    //     ? ref
    //     : "";
    // const reference = params.get("reference");
    if (!reference) {
      router.replace("/pricing");
    }

    const verifyUser = async () => {
      const res = await fetch("/api/paystack/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reference }),
      });

      const data = await res.json();
      console.log(data, "data");
      if (!res.ok) {
        alert(data?.error || "Payment verification failed");
        router.replace("/pricing");
        return;
      }

      router.replace(`sign-up?t=${encodeURIComponent(data.token)}`);
    };

    verifyUser();
  }, [router]);

  if (verified) {
    return (
      <div className="h-full w-full flex justify-center items-center">
        {/* <SignUp
          signInUrl={"/login-student"}
          appearance={{
            elements: {
              footer: "hidden",
              footerAction: "hidden",
              footerActionLink: "hidden",
            },
          }}
        /> */}
      </div>
    );
  }
  return (
    <GradientContainer classname="relative h-[80vh] w-full pt-28 pb-20 md:pt-32 md:pb-28 overflow-hidden">
      <div className="mx-auto flex w-full max-w-xl flex-col items-center justify-center px-4 text-center">
        <div className="mb-5 flex items-center justify-center">
          <div className="relative">
            <div className="h-12 w-12 animate-spin rounded-full border-[3px] border-emerald-400/25 border-t-emerald-400" />
            <div className="pointer-events-none absolute inset-0 rounded-full ring-1 ring-emerald-400/15" />
          </div>
        </div>

        <h2 className="text-base text-gray-300 font-semibold tracking-tight md:text-lg">
          Verifying your transaction…
        </h2>
        <p className="mt-2 text-sm text-gray-300 text-muted-foreground">
          This usually takes a few seconds. Please don’t close this tab.
        </p>

        <div className="mt-6 h-px w-32 bg-linear-to-r from-transparent via-emerald-400/30 to-transparent" />
      </div>
    </GradientContainer>
  );
}

export default function VerifyPage() {
  return (
    <Suspense fallback={<SectionLoader />}>
      <Verify />
    </Suspense>
  );
}
