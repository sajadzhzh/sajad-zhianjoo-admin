
"use client";

import { useEffect, useState } from "react";

type Ability = {
  id: number;
  name: string;
  sort: number;
};

type MultiSelectProps = {
  selected: string[];
  setSelected: React.Dispatch<React.SetStateAction<string[]>>;
};

export default function MultiSelect({
  selected,
  setSelected,
}: MultiSelectProps) {
  const [technologies, setTechnologies] = useState<Ability[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const GetAbilities = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_SERVER_URL}/api/abilities`,
          {
            method: "GET",
            signal: controller.signal,
            cache: "no-store",
          },
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "دریافت مهارت‌ها با مشکل مواجه شد.",
          );
        }

        const abilities: Ability[] = Array.isArray(result.data)
          ? result.data
          : [];

        setTechnologies(
          abilities.sort((a, b) => a.sort - b.sort),
        );
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }

        setError(
          err instanceof Error
            ? err.message
            : "خطا در دریافت اطلاعات.",
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    GetAbilities();

    return () => controller.abort();
  }, []);

  const toggleItem = (item: string) => {
    setSelected((prev) =>
      prev.includes(item)
        ? prev.filter((value) => value !== item)
        : [...prev, item],
    );
  };

  return (
    <div className="w-full md:col-span-2">
      <div className="flex flex-col gap-2">
        <label className="text-sm">مهارت‌ها</label>

        <div className="rounded-xl border border-(--border) bg-(--surface) p-2">
          {loading ? (
            <p className="py-2 text-center text-sm text-(--text-secondary)">
              در حال دریافت مهارت‌ها...
            </p>
          ) : error ? (
            <p className="py-2 text-center text-sm text-red-500">
              {error}
            </p>
          ) : technologies.length === 0 ? (
            <p className="py-2 text-center text-sm text-(--text-secondary)">
              مهارتی ثبت نشده است.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {technologies.map((item) => {
                const isSelected = selected.includes(item.name);

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleItem(item.name)}
                    className={`rounded-lg border px-3 py-1.5 text-sm transition ${
                      isSelected
                        ? "border-(--primary) bg-(--primary) text-white"
                        : "border-(--border) hover:border-(--primary)"
                    }`}
                  >
                    {item.name}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
