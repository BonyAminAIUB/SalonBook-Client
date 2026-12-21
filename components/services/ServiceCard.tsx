import Image from "next/image";
import Link from "next/link";
import { Clock } from "lucide-react";
import type { Service } from "@/lib/data/services";

export default function ServiceCard({ service }: { service: Service }) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-[#ece5dc] bg-white transition-shadow hover:shadow-[0_10px_30px_rgba(34,29,26,0.08)]">
      <div className="relative aspect-[4/3] w-full overflow-hidden">
        <Image
          src={service.image}
          alt={service.serviceName}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover transition-transform duration-300 group-hover:scale-105"
        />
      </div>

      <div className="flex flex-1 flex-col gap-3 p-5">
        <span className="w-fit rounded-full bg-[#f4ece3] px-3 py-1 text-xs font-medium text-[#7a5f4b]">
          {service.category}
        </span>

        <h3 className="font-heading text-lg font-semibold text-ink">
          {service.serviceName}
        </h3>

        <div className="flex items-center justify-between">
          <span className="text-lg font-semibold text-primary">${service.price}</span>
          <span className="flex items-center gap-1 text-xs text-[#8b8078]">
            <Clock className="h-3.5 w-3.5" />
            {service.duration} min
          </span>
        </div>

        <p className="text-sm leading-6 text-[#7b7169]">{service.description}</p>

        <Link
          href={`/services/${service.id}`}
          className="mt-auto rounded-full border border-[#e5ddd4] px-4 py-2 text-center text-sm font-medium text-ink transition-colors hover:border-primary hover:text-primary"
        >
          View Details
        </Link>
      </div>
    </article>
  );
}
