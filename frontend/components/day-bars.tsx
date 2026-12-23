"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { taka } from "@/lib/format";

export interface DayValue {
  /** Short name for the axis, like 24 Dec */
  label: string;
  value: number;
}

interface Props {
  data: DayValue[];
  /** What one bar means, for the tooltip and for screen readers */
  name: string;
  money?: boolean;
}

/** Round steps on the side, like 0, 500, 1000 */
function steps(highest: number) {
  const rough = Math.max(highest, 1) / 4;
  const size = 10 ** Math.floor(Math.log10(rough));
  const step = Math.max(1, [1, 2, 2.5, 5, 10].map((n) => n * size).find((n) => n >= rough) ?? rough);
  return Array.from({ length: Math.ceil(Math.max(highest, 1) / step) + 1 }, (_, index) => index * step);
}

/** One bar per day, one colour, because there is only one thing to compare */
export function DayBars({ data, name, money }: Props) {
  const show = (value: number) => (money ? taka(value) : String(value));
  const ticks = steps(Math.max(...data.map((day) => day.value)));
  const short = (value: number) => (money && value >= 1000 ? `৳${value / 1000}k` : show(value));

  return (
    <figure className="m-0">
      <div className="h-60 w-full" aria-hidden>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} accessibilityLayer={false} margin={{ top: 8, right: 4, bottom: 0, left: 0 }} barCategoryGap="28%">
            <CartesianGrid vertical={false} stroke="#e7ebf2" />
            <XAxis dataKey="label" tickLine={false} axisLine={{ stroke: "#b9c3d3" }} tick={{ fill: "#5f6b84", fontSize: 13 }} interval="preserveStartEnd" minTickGap={18} />
            <YAxis ticks={ticks} domain={[0, ticks[ticks.length - 1]]} tickLine={false} axisLine={false} width={48} tick={{ fill: "#5f6b84", fontSize: 13 }} tickFormatter={short} />
            <Tooltip
              cursor={{ fill: "#eef2fb" }}
              isAnimationActive={false}
              content={({ active, payload, label }) =>
                active && payload?.length ? (
                  <div className="rounded-control border border-line bg-white px-3 py-2 text-[15px] shadow-lg">
                    <p className="text-muted">{label}</p>
                    <p className="font-bold text-ink">
                      {show(Number(payload[0].value))} <span className="font-normal text-body">{name}</span>
                    </p>
                  </div>
                ) : null
              }
            />
            <Bar dataKey="value" fill="#0a2463" radius={[4, 4, 0, 0]} maxBarSize={36} isAnimationActive={false} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <table className="sr-only">
        <caption>{name} by day</caption>
        <tbody>
          {data.map((day) => (
            <tr key={day.label}>
              <th scope="row">{day.label}</th>
              <td>{show(day.value)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
