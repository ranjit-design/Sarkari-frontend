"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Banknote, Calculator, Loader2 } from "lucide-react";
import { apiErrorMessage, endpoints } from "@/lib/api";
import type { Lang } from "@/types/api";

export function IncomeTaxCalculator({ lang }: { lang: Lang }) {
  const isNe = lang === "ne";
  const [annualIncome, setAnnualIncome] = useState("1200000");
  const [maritalStatus, setMaritalStatus] = useState<"SINGLE" | "COUPLE">("SINGLE");
  const [ssf, setSsf] = useState("0");
  const [citPf, setCitPf] = useState("0");
  const [lifeInsurance, setLifeInsurance] = useState("0");
  const [healthInsurance, setHealthInsurance] = useState("0");
  const [isSsfContributor, setIsSsfContributor] = useState(false);
  const [isFemaleSingle, setIsFemaleSingle] = useState(false);

  const taxMut = useMutation({
    mutationFn: () =>
      endpoints.calculateIncomeTax({
        annual_income: Number(annualIncome) || 0,
        marital_status: maritalStatus,
        ssf_contribution: Number(ssf) || 0,
        cit_pf_contribution: Number(citPf) || 0,
        life_insurance_premium: Number(lifeInsurance) || 0,
        health_insurance_premium: Number(healthInsurance) || 0,
        is_ssf_contributor: isSsfContributor,
        is_female_single: isFemaleSingle,
      }),
  });

  const inputCls =
    "w-full rounded-xl border border-slate-300 bg-slate-50/50 px-3.5 py-2.5 text-sm sm:text-base font-medium text-slate-900 focus:border-[#104e9e] focus:bg-white focus:outline-none";
  const labelCls = "block text-xs font-bold uppercase tracking-wide text-slate-700 mb-1.5";

  return (
    <div className="grid gap-6 lg:grid-cols-12 items-start">
      {/* LEFT 6 COLS: Income & Deductions Form */}
      <div className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs">
        <div className="bg-[#104e9e] px-6 py-4 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Calculator className="h-5 w-5 text-amber-300" />
            <h2 className="text-sm sm:text-base font-bold uppercase tracking-wide">
              {isNe ? "आयकर र मासिक TDS विवरण (FY 2082/83)" : "Nepal Income Tax Inputs (FY 2082/83)"}
            </h2>
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            taxMut.mutate();
          }}
          className="p-6 space-y-4"
        >
          <div className="grid grid-cols-2 gap-2.5">
            {(["SINGLE", "COUPLE"] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setMaritalStatus(status)}
                className={`rounded-xl border px-4 py-2.5 text-sm font-bold cursor-pointer ${
                  maritalStatus === status
                    ? "border-[#104e9e] bg-[#eff4ff] text-[#104e9e]"
                    : "border-slate-200 bg-slate-50 text-slate-700"
                }`}
              >
                {status === "SINGLE"
                  ? isNe
                    ? "अविवाहित (Single)"
                    : "Single (Individual)"
                  : isNe
                    ? "दम्पती (Couple)"
                    : "Married (Couple)"}
              </button>
            ))}
          </div>

          <div>
            <label className={labelCls}>
              {isNe ? "वार्षिक कुल आम्दानी (NPR)" : "Annual Gross Income (NPR)"}{" "}
              <span className="text-red-600">*</span>
            </label>
            <input
              required
              type="number"
              min={0}
              value={annualIncome}
              onChange={(e) => setAnnualIncome(e.target.value)}
              className={inputCls}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelCls}>SSF Contribution (NPR/yr)</label>
              <input
                type="number"
                min={0}
                value={ssf}
                onChange={(e) => setSsf(e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>CIT / PF Contribution (NPR/yr)</label>
              <input
                type="number"
                min={0}
                value={citPf}
                onChange={(e) => setCitPf(e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Life Insurance (Max 40k)</label>
              <input
                type="number"
                min={0}
                value={lifeInsurance}
                onChange={(e) => setLifeInsurance(e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Health Insurance (Max 20k)</label>
              <input
                type="number"
                min={0}
                value={healthInsurance}
                onChange={(e) => setHealthInsurance(e.target.value)}
                className={inputCls}
              />
            </div>
          </div>

          <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm">
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={isSsfContributor}
                onChange={(e) => setIsSsfContributor(e.target.checked)}
                className="h-4 w-4 accent-[#104e9e]"
              />
              <span>SSF Contributor (Waives 1% Social Security Tax on first slab)</span>
            </label>
            {maritalStatus === "SINGLE" && (
              <label className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isFemaleSingle}
                  onChange={(e) => setIsFemaleSingle(e.target.checked)}
                  className="h-4 w-4 accent-[#104e9e]"
                />
                <span>Female Employee Rebate (10% rebate on employment tax)</span>
              </label>
            )}
          </div>

          <button
            type="submit"
            disabled={taxMut.isPending}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#104e9e] px-6 py-3 text-base font-bold text-white hover:bg-[#0d3f80] cursor-pointer"
          >
            {taxMut.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Banknote className="h-4 w-4" />
            )}
            <span>{isNe ? "कर र मासिक TDS गणना गर्नुहोस्" : "Calculate Income Tax & TDS"}</span>
          </button>
        </form>
      </div>

      {/* RIGHT 6 COLS: Slab-by-Slab Breakdown */}
      <div className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs">
        <div className="bg-[#0f295c] px-6 py-4 text-white flex items-center justify-between">
          <span className="text-sm sm:text-base font-bold uppercase tracking-wide">
            {isNe ? "कर स्ल्याब विवरण (Tax Breakdown)" : "Tax & Monthly TDS Breakdown"}
          </span>
          {taxMut.data && (
            <span className="rounded-full bg-white/15 px-3 py-0.5 text-xs font-semibold">
              {taxMut.data.fiscal_year}
            </span>
          )}
        </div>

        <div className="p-6 space-y-5">
          {taxMut.isError && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {apiErrorMessage(taxMut.error)}
            </div>
          )}

          {!taxMut.data ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-sm text-slate-600">
              {isNe
                ? "आम्दानी र कटौती विवरण भरेर 'गणना गर्नुहोस्' थिच्नुहोस्।"
                : "Enter your annual income and deductions on the left to see your exact Nepal tax slabs and monthly TDS."}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-blue-200 bg-[#eff4ff] p-4">
                  <div className="text-xs font-bold uppercase text-slate-600">Annual Net Tax</div>
                  <div className="text-2xl font-extrabold text-[#0f295c] mt-1">
                    NPR {taxMut.data.net_tax.toLocaleString("en-US")}
                  </div>
                </div>
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                  <div className="text-xs font-bold uppercase text-slate-600">Monthly TDS</div>
                  <div className="text-2xl font-extrabold text-emerald-800 mt-1">
                    NPR {taxMut.data.monthly_tds.toLocaleString("en-US")}
                  </div>
                </div>
              </div>

              <div className="text-xs text-slate-700 flex flex-wrap gap-4">
                <span>
                  Taxable Income:{" "}
                  <strong>NPR {taxMut.data.taxable_income.toLocaleString("en-US")}</strong>
                </span>
                <span>
                  Deductions:{" "}
                  <strong>NPR {taxMut.data.deductions.total.toLocaleString("en-US")}</strong>
                </span>
                <span>
                  Effective Rate: <strong>{taxMut.data.effective_rate_percent}%</strong>
                </span>
              </div>

              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase">
                    <tr>
                      <th className="px-3 py-2.5">Slab (NPR)</th>
                      <th className="px-3 py-2.5">Rate</th>
                      <th className="px-3 py-2.5">Taxable</th>
                      <th className="px-3 py-2.5">Tax</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {taxMut.data.slabs.map((s, idx) => (
                      <tr key={idx}>
                        <td className="px-3 py-2 font-medium text-slate-800">
                          {s.from.toLocaleString()} – {s.to ? s.to.toLocaleString() : "Above"}
                        </td>
                        <td className="px-3 py-2 font-bold text-[#104e9e]">{s.rate_percent}%</td>
                        <td className="px-3 py-2">{s.taxable_amount.toLocaleString()}</td>
                        <td className="px-3 py-2 font-semibold">{s.tax.toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <p className="text-[11px] text-slate-500">{taxMut.data.disclaimer}</p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
