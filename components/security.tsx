import type { SiteSetting } from '@/payload-types'

export function Security({ security }: { security: SiteSetting['security'] }) {
  return (
    <section id="security" className="border-edge bg-paper border-t-2 py-11">
      <div className="page-shell">
        <div className="border-edge border-b-2 pb-4.5">
          <p className="label-mono text-ink-2 mb-1.5">{security.eyebrow}</p>
          <h2 className="font-display text-ink text-[40px] leading-[0.9] md:text-[60px]">
            {security.heading}
          </h2>
        </div>

        <ul className="list-none">
          {security.points.map((point, i) => (
            <li key={point.id ?? i} className="rule-y flex items-baseline gap-3 py-4">
              <span aria-hidden="true" className="bg-accent-hot block h-[9px] w-[9px] flex-none" />
              <span className="text-ink text-[17px] leading-[1.6]">{point.text}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
