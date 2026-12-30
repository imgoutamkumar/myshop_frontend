export interface RazorpaySuccessResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

export interface RazorpayOpenOptions {
  key: string;
  amountPaise: number;
  currency?: string;
  orderId: string;
  orderNumber: string;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  preferredMethod?: "upi" | "card";
}

interface RazorpayInstance {
  open: () => void;
  on: (event: string, cb: (resp: unknown) => void) => void;
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => RazorpayInstance;
  }
}

let scriptPromise: Promise<boolean> | null = null;

export function loadRazorpayScript(): Promise<boolean> {
  if (typeof window === "undefined") return Promise.resolve(false);
  if (window.Razorpay) return Promise.resolve(true);

  if (!scriptPromise) {
    scriptPromise = new Promise((resolve) => {
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.async = true;
      script.onload = () => resolve(true);
      script.onerror = () => {
        scriptPromise = null;
        resolve(false);
      };
      document.body.appendChild(script);
    });
  }
  return scriptPromise;
}

export async function openRazorpayCheckout(
  opts: RazorpayOpenOptions
): Promise<RazorpaySuccessResponse> {
  const loaded = await loadRazorpayScript();
  if (!loaded || !window.Razorpay) {
    throw new Error(
      "Could not load Razorpay Checkout. Check your internet connection and retry."
    );
  }

  return new Promise((resolve, reject) => {
    const RazorpayCtor = window.Razorpay!;
    const rzp = new RazorpayCtor({
      key: opts.key,
      amount: opts.amountPaise,
      currency: opts.currency || "INR",
      name: "PikaPika Atelier",
      description: `Order ${opts.orderNumber}`,
      order_id: opts.orderId,
      prefill: {
        name: opts.customerName || "",
        email: opts.customerEmail || "",
        contact: opts.customerPhone || "",
        method: opts.preferredMethod,
      },
      theme: {
        color: "#B53F66", // Matches your berry-rose checkout theme
      },
      handler: (response: RazorpaySuccessResponse) => {
        resolve(response);
      },
      modal: {
        ondismiss: () => {
          reject(
            new Error("Payment window closed before completion. You can retry anytime.")
          );
        },
      },
    });

    rzp.on("payment.failed", (resp: unknown) => {
      const errObj = resp as { error?: { description?: string } };
      reject(
        new Error(
          errObj?.error?.description ||
            "Payment failed at your bank. Please try another method."
        )
      );
    });

    rzp.open();
  });
}