import { motion } from "framer-motion";
import { Cpu, Radio } from "lucide-react";
import { billerColor } from "../utils/billerColor";

export default function CardPreview({ biller, lastFour }) {
  const masked = `••••  ••••  ••••  ${lastFour || "••••"}`;
  return (
    <motion.div
      className="relative isolate aspect-[1.586] w-full max-w-sm overflow-hidden rounded-[20px] border border-white/10 bg-[#15233D] p-5 text-white sm:p-6"
      initial={false}
    >
      <div className="absolute -right-10 -top-16 -z-10 h-48 w-48 rounded-full border border-white/10" />
      <div className="absolute -right-2 -top-8 -z-10 h-32 w-32 rounded-full border border-white/10" />
      <div className="absolute bottom-0 right-0 h-1.5 w-24 rounded-tl-full" style={{ backgroundColor: billerColor(biller?.productCode) }} />
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/55">Credit card</p>
          <p className="mt-1 max-w-[190px] truncate text-sm font-semibold">
            {biller?.productName || "Your card"}
          </p>
        </div>
        <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/60">SameDay</span>
      </div>
      <div className="absolute left-5 top-[42%] sm:left-6">
        <div className="flex h-8 w-11 items-center justify-center rounded-md border border-white/25 bg-[#D9C89A] text-[#816F49]">
          <Cpu className="h-6 w-7" strokeWidth={1.4} />
        </div>
      </div>
      <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between sm:bottom-6 sm:left-6 sm:right-6">
        <div>
          <p className="tabular-nums text-base font-medium tracking-[0.1em] sm:text-lg">{masked}</p>
          <p className="mt-2 text-[9px] font-medium uppercase tracking-[0.18em] text-white/55">Card number protected</p>
        </div>
        <Radio className="h-6 w-6 rotate-90 text-white/55" strokeWidth={1.5} />
      </div>
    </motion.div>
  );
}
