import { Check, X, Orbit } from "lucide-react";
import { motion } from "framer-motion";

export default function StatusAnimation({ status }) {
  if (status === "SUCCESS") {
    return (
      <motion.div
        className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald/10"
        initial={{ scale: 0.85, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.25 }}
        aria-hidden="true"
      >
        <Check className="h-10 w-10 text-emerald" strokeWidth={1.75} />
      </motion.div>
    );
  }
  if (status === "FAILED" || status === "REFUNDED") {
    return (
      <motion.div
        className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-danger/10"
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        aria-hidden="true"
      >
        <X className="h-10 w-10 text-danger" strokeWidth={1.75} />
      </motion.div>
    );
  }
  return (
    <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border border-warning/40 bg-warning/10" aria-hidden="true">
      <Orbit className="h-9 w-9 text-[#9A6500]" strokeWidth={1.75} />
    </div>
  );
}
