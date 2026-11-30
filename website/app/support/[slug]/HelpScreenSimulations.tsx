"use client";

import React from "react";
import { useLanguage } from "../../../components/LanguageProvider";
import {
  Bell,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  Copy,
  Crown,
  FileText,
  Home,
  Mail,
  MoreHorizontal,
  Plus,
  Receipt,
  ShieldCheck,
  Smartphone,
  Trash2,
  Upload,
  User,
  UserPlus,
  Users,
  Wrench,
  X,
} from "lucide-react";

export type HelpMockupId =
  | "mobile-onboarding-invite"
  | "mobile-role-dashboards"
  | "mobile-subscription-account"
  | "invite-tenant-modal"
  | "tenant-proposal-accept"
  | "lease-contract-audit"
  | "rent-timeline-declare"
  | "rent-confirmed-report"
  | "maintenance-report-sla"
  | "agency-profile-team"
  | "agency-xml-leads"
  | "agency-edit-owners-menu"
  | "agency-landlord-invite-preview"
  | "agency-pending-approvals"
  | "agency-approve-receipt"
  | "agency-eop-registry"
  | "agency-aml-scoring"
  | "bill-upload-approval"
  | "maintenance-cost-offset"
  | "agency-advance-charge"
  | "maintenance-reimbursement-close"
  | "agency-listings-portfolio"
  | "agency-listing-handover"
  | "agency-leads-crm"
  | "agency-storefront-preview"
  | "agency-storefront-settings"
  | "agency-tasks-board"
  | "agency-modules-selector"
  | "notifications-security"
  | "lease-renewal-close"
  | "agency-billing-invoices"
  | "agency-recommendation-qr"
  | "agency-dashboard-cockpit"
  | "agency-finance-action-report"
  | "property-bulk-paid-audit";

function AppWindowFrame({
  title,
  badge,
  children,
}: {
  title: string;
  badge?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-[10px] border border-[#E5E3DF] bg-white shadow-[0_1px_0_rgba(0,0,0,0.04),0_2px_8px_rgba(0,0,0,0.06)] overflow-hidden">
      <div className="px-3.5 py-2.5 border-b border-[#E5E3DF] bg-[#F8F7F5] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="flex items-center gap-1.5 flex-shrink-0" aria-hidden="true">
            <span className="w-2.5 h-2.5 rounded-full bg-[#E5E3DF]" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#E5E3DF]" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#E5E3DF]" />
          </div>
          <span className="text-xs font-bold text-[#4A4A4A] truncate ml-1">
            {title}
          </span>
        </div>
        {badge && (
          <span className="text-xs font-semibold text-[#1B5888] bg-[#E5EEF6] px-2 py-0.5 rounded-[6px] flex-shrink-0">
            {badge}
          </span>
        )}
      </div>
      <div className="p-4 sm:p-5 bg-white">{children}</div>
    </div>
  );
}

function MobileAppBar({ roleLabel }: { roleLabel: string }) {
  return (
    <div className="px-3.5 py-2.5 border-b border-[#E5E3DF] bg-white flex items-center justify-between gap-2">
      <div className="flex items-center gap-2">
        <img
          src="/assets/logo.png"
          alt="Stanomer"
          className="w-5 h-5 object-contain"
        />
        <span className="text-xs font-bold text-[#1A1A1A]">Stanomer</span>
      </div>
      <div className="flex items-center gap-2">
        <Bell className="w-3.5 h-3.5 text-[#666666]" />
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F8F7F5] border border-[#E5E3DF] text-xs font-semibold text-[#1A1A1A]">
          <span className="w-4 h-4 rounded-full bg-[#1B5888] text-white text-[12px] leading-none flex items-center justify-center font-bold">
            M
          </span>
          <span>{roleLabel}</span>
        </span>
      </div>
    </div>
  );
}

export function HelpScreenSimulation({
  mockupId,
  captionKey,
}: {
  mockupId: HelpMockupId;
  captionKey: string;
}) {
  const { t } = useLanguage();

  const renderContent = () => {
    switch (mockupId) {
      case "mobile-onboarding-invite":
        return (
          <div className="max-w-sm mx-auto rounded-[12px] border border-[#E5E3DF] bg-[#F8F7F5] overflow-hidden shadow-sm">
            <MobileAppBar roleLabel={t("help_sim_role_tenant")} />
            <div className="p-4 space-y-3">
              <div className="p-3.5 rounded-[10px] bg-white border border-[#1B5888]/30 shadow-sm flex items-center justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-[8px] bg-[#E5EEF6] text-[#1B5888] flex items-center justify-center flex-shrink-0">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <span className="inline-block rounded-[6px] px-2 py-0.5 text-xs font-bold bg-[#E5EEF6] text-[#1B5888] mb-1">
                      {t("help_sim_pending")}
                    </span>
                    <p className="text-sm font-bold text-[#1A1A1A] truncate">
                      Njegoševa 24, Novi Sad
                    </p>
                    <p className="text-xs text-[#666666] truncate">
                      {t("help_sim_invited_by")}: Balkan Dom d.o.o.
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#1B5888] flex-shrink-0" />
              </div>
            </div>
          </div>
        );

      case "mobile-role-dashboards":
        return (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Tenant Dashboard */}
            <div className="rounded-[12px] border border-[#E5E3DF] bg-[#F8F7F5] overflow-hidden">
              <MobileAppBar roleLabel={t("help_sim_role_tenant")} />
              <div className="p-3.5 space-y-3">
                <div className="p-4 rounded-[10px] bg-[#1B5888] text-white space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="px-2 py-0.5 rounded-[6px] bg-white/15 font-bold">
                      {t("help_sim_role_tenant")}
                    </span>
                    <span className="font-mono opacity-85">11.2026</span>
                  </div>
                  <p className="font-mono text-2xl font-semibold">500,00 EUR</p>
                  <div className="grid grid-cols-2 gap-2 pt-1 text-xs">
                    <div className="p-2 rounded-[8px] bg-white/10">
                      <p className="opacity-80">{t("help_sim_due_day")}</p>
                      <p className="font-mono font-semibold">01.12.2026</p>
                    </div>
                    <div className="p-2 rounded-[8px] bg-white/10">
                      <p className="opacity-80">{t("help_sim_monthly_rent")}</p>
                      <p className="font-mono font-semibold">500,00 EUR</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Landlord Dashboard */}
            <div className="rounded-[12px] border border-[#E5E3DF] bg-[#F8F7F5] overflow-hidden">
              <MobileAppBar roleLabel={t("help_sim_role_landlord")} />
              <div className="p-3.5 space-y-3">
                <div className="p-4 rounded-[10px] bg-[#12406A] text-white space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="px-2 py-0.5 rounded-[6px] bg-white/15 font-bold">
                      {t("help_sim_role_landlord")}
                    </span>
                    <span className="font-mono opacity-85">100%</span>
                  </div>
                  <p className="text-xs opacity-85">{t("help_sim_collected_rent")}</p>
                  <p className="font-mono text-2xl font-semibold">500,00 EUR</p>
                </div>
              </div>
            </div>
          </div>
        );

      case "mobile-subscription-account":
        return (
          <div className="max-w-md mx-auto space-y-3">
            <div className="p-4 rounded-[10px] bg-[#E6F3EA]/70 border border-[#2A6E43]/25 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-[8px] bg-white text-[#2A6E43] flex items-center justify-center border border-[#2A6E43]/20">
                  <Crown className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#2A6E43]">
                    {t("restore_purchases_title")}
                  </p>
                  <p className="text-xs text-[#4A4A4A]">Explorer Premium</p>
                </div>
              </div>
              <span className="px-3 py-1.5 rounded-[8px] bg-[#2A6E43] text-white text-xs font-bold">
                App Store / Play
              </span>
            </div>

            <div className="p-4 rounded-[10px] bg-[#FBEAE6]/70 border border-[#A33C29]/25 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-[8px] bg-white text-[#A33C29] flex items-center justify-center border border-[#A33C29]/20">
                  <Trash2 className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#A33C29]">
                    {t("delete_account_title")}
                  </p>
                  <p className="text-xs text-[#4A4A4A]">ZZPL / GDPR</p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#A33C29]" />
            </div>
          </div>
        );

      case "invite-tenant-modal":
        return (
          <AppWindowFrame
            title={t("help_sim_invite_tenant_title")}
            badge={t("help_sim_badge")}
          >
            <div className="space-y-3.5">
              <div className="p-3 rounded-[8px] bg-[#F8F7F5] border border-[#E5E3DF]">
                <p className="text-sm font-bold text-[#1A1A1A]">Njegoševa 24, Novi Sad</p>
                <p className="text-xs text-[#666666]">2.0 · 54 m² · 500,00 EUR</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <p className="text-xs font-bold text-[#4A4A4A] mb-1">
                    {t("help_sim_full_name")} *
                  </p>
                  <div className="px-3 py-2 rounded-[8px] border border-[#E5E3DF] bg-[#F8F7F5] text-sm text-[#1A1A1A]">
                    Marko Petrović
                  </div>
                </div>
                <div>
                  <p className="text-xs font-bold text-[#4A4A4A] mb-1">
                    {t("email")} *
                  </p>
                  <div className="px-3 py-2 rounded-[8px] border-2 border-[#1B5888] bg-white text-sm text-[#1A1A1A]">
                    marko.petrovic@example.rs
                  </div>
                </div>
              </div>

              <div className="p-3 rounded-[8px] border border-dashed border-[#E5E3DF] bg-[#F8F7F5] flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs text-[#4A4A4A]">
                  <Upload className="w-4 h-4 text-[#1B5888]" />
                  <span className="font-semibold">{t("help_sim_id_doc")}</span>
                </div>
                <span className="px-2.5 py-1 rounded-[6px] border border-[#E5E3DF] bg-white text-xs font-semibold text-[#1B5888]">
                  {t("help_sim_choose_file")}
                </span>
              </div>

              <div className="pt-1 flex justify-end">
                <span className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[10px] bg-[#1B5888] text-white text-xs sm:text-sm font-bold shadow-sm">
                  <UserPlus className="w-4 h-4" />
                  {t("help_sim_invite_tenant_btn")}
                </span>
              </div>
            </div>
          </AppWindowFrame>
        );

      case "tenant-proposal-accept":
        return (
          <div className="max-w-md mx-auto rounded-[12px] border border-[#E5E3DF] bg-[#F8F7F5] overflow-hidden shadow-sm">
            <MobileAppBar roleLabel={t("help_sim_role_tenant")} />
            <div className="p-4 space-y-3.5">
              <div className="p-4 rounded-[10px] bg-white border border-[#E5E3DF] space-y-2.5">
                <div className="flex items-center justify-between text-xs sm:text-sm">
                  <span className="text-[#4A4A4A]">{t("help_sim_monthly_rent")}</span>
                  <span className="font-mono font-semibold text-[#1A1A1A]">500,00 EUR</span>
                </div>
                <div className="flex items-center justify-between text-xs sm:text-sm">
                  <span className="text-[#4A4A4A]">{t("help_sim_deposit")}</span>
                  <span className="font-mono font-semibold text-[#1A1A1A]">500,00 EUR</span>
                </div>
                <div className="flex items-center justify-between text-xs sm:text-sm">
                  <span className="text-[#4A4A4A]">{t("help_sim_due_day")}</span>
                  <span className="font-mono font-semibold text-[#1A1A1A]">01.</span>
                </div>

                <div className="pt-2.5 border-t border-[#E5E3DF] space-y-1.5">
                  <p className="text-xs font-bold text-[#1A1A1A]">
                    {t("help_sim_expense_dist")}
                  </p>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#4A4A4A]">Infostan / EPS</span>
                    <span className="font-semibold text-[#1B5888]">
                      {t("help_sim_tenant_pays")}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#4A4A4A]">Internet / TV</span>
                    <span className="font-semibold text-[#2A6E43]">
                      {t("help_sim_included")}
                    </span>
                  </div>
                </div>
              </div>

              <div className="w-full py-2.5 rounded-[10px] bg-[#1B5888] text-white text-center text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5">
                <Check className="w-4 h-4" />
                {t("help_sim_accept_lease_btn")}
              </div>
            </div>
          </div>
        );

      case "lease-contract-audit":
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <AppWindowFrame title="Njegoševa 24, Novi Sad" badge={t("help_sim_active_lease")}>
              <div className="space-y-3">
                <div>
                  <p className="text-xs font-semibold text-[#666666]">
                    {t("help_sim_monthly_rent")}
                  </p>
                  <p className="font-mono text-xl font-semibold text-[#1A1A1A]">
                    500,00 EUR
                  </p>
                </div>
                <div className="pt-3 border-t border-[#E5E3DF] space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-[#666666]">{t("help_sim_role_landlord")}</span>
                    <span className="font-semibold text-[#1A1A1A]">Jelena Nikolić</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#666666]">{t("help_sim_due_day")}</span>
                    <span className="font-mono font-semibold text-[#1A1A1A]">
                      01.09.2026 - 01.09.2027
                    </span>
                  </div>
                </div>
              </div>
            </AppWindowFrame>

            <AppWindowFrame title="Audit Log">
              <ul className="space-y-2.5 text-xs">
                {[
                  { key: "help_sim_audit_signed", time: "27.11.2026, 22:14" },
                  { key: "help_sim_audit_sent", time: "27.11.2026, 19:58" },
                  { key: "help_sim_audit_created", time: "27.11.2026, 19:51" },
                ].map((ev) => (
                  <li
                    key={ev.key}
                    className="p-2.5 rounded-[8px] bg-[#F8F7F5] border border-[#E5E3DF] flex items-start justify-between gap-2"
                  >
                    <span className="font-semibold text-[#1A1A1A]">{t(ev.key)}</span>
                    <span className="font-mono text-[#666666] whitespace-nowrap">
                      {ev.time}
                    </span>
                  </li>
                ))}
              </ul>
            </AppWindowFrame>
          </div>
        );

      case "rent-timeline-declare":
        return (
          <AppWindowFrame title="Njegoševa 24 · 11.2026" badge={t("help_sim_awaiting")}>
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2 text-xs">
                <span className="px-2.5 py-1 rounded-[6px] bg-[#1B5888] text-white font-bold">
                  {t("help_sim_payment_method_bank")}
                </span>
                <span className="px-2.5 py-1 rounded-[6px] bg-[#F8F7F5] border border-[#E5E3DF] text-[#4A4A4A] font-semibold">
                  {t("help_sim_payment_method_cash")}
                </span>
              </div>

              <div className="p-4 rounded-[10px] border-l-[3px] border-l-[#8A5206] border border-[#E5E3DF] bg-[#FBF1DC]/35 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-[8px] bg-white border border-[#E5E3DF] text-[#1B5888] flex items-center justify-center">
                      <Home className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="font-mono text-base font-semibold text-[#1A1A1A]">
                        500,00 EUR
                      </p>
                      <p className="text-xs text-[#666666]">{t("help_sim_monthly_rent")}</p>
                    </div>
                  </div>
                  <span className="st-pill-pending">{t("help_sim_awaiting")}</span>
                </div>

                <div className="pt-2.5 border-t border-[#E5E3DF] flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono text-[#666666]">27.11.2026</span>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[6px] bg-[#E6F3EA] text-[#2A6E43] font-bold">
                    <FileText className="w-3.5 h-3.5" />
                    {t("help_sim_view_receipt")}
                  </span>
                </div>
              </div>
            </div>
          </AppWindowFrame>
        );

      case "rent-confirmed-report":
        return (
          <AppWindowFrame title={t("help_sim_collected_rent")} badge={t("help_sim_paid")}>
            <div className="space-y-3">
              <div className="p-4 rounded-[10px] bg-[#E6F3EA]/60 border border-[#2A6E43]/25 flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-[#2A6E43]">
                    {t("help_sim_collected_rent")}
                  </p>
                  <p className="font-mono text-2xl font-semibold text-[#1A1A1A]">
                    500,00 EUR
                  </p>
                </div>
                <span className="st-pill-paid">
                  <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                  {t("help_sim_paid")}
                </span>
              </div>

              <div className="p-3.5 rounded-[8px] border border-[#E5E3DF] bg-[#F8F7F5] flex items-center justify-between gap-3 text-xs">
                <div>
                  <p className="font-bold text-[#1A1A1A]">Njegoševa 24, Novi Sad</p>
                  <p className="font-mono text-[#666666]">01.11.2026 · 500,00 EUR</p>
                </div>
                <span className="inline-flex items-center gap-1 text-[#1B5888] font-bold">
                  <Receipt className="w-3.5 h-3.5" />
                  {t("help_sim_view_receipt")}
                </span>
              </div>
            </div>
          </AppWindowFrame>
        );

      case "maintenance-report-sla":
        return (
          <AppWindowFrame title="Maintenance & Repairs">
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-2.5 text-center">
                <div className="p-3 rounded-[8px] bg-[#FBF1DC]/60 border border-[#8A5206]/20">
                  <p className="font-mono text-lg font-semibold text-[#8A5206]">1</p>
                  <p className="text-xs font-bold text-[#4A4A4A]">
                    {t("help_sim_in_progress")}
                  </p>
                </div>
                <div className="p-3 rounded-[8px] bg-[#E6F3EA]/60 border border-[#2A6E43]/20">
                  <p className="font-mono text-lg font-semibold text-[#2A6E43]">4</p>
                  <p className="text-xs font-bold text-[#4A4A4A]">
                    {t("help_sim_resolved")}
                  </p>
                </div>
                <div className="p-3 rounded-[8px] bg-[#E5EEF6]/60 border border-[#1B5888]/20">
                  <p className="font-mono text-lg font-semibold text-[#1B5888]">1.2d</p>
                  <p className="text-xs font-bold text-[#4A4A4A]">
                    {t("help_sim_avg_sla")}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between p-3 rounded-[8px] border border-[#E5E3DF] bg-[#F8F7F5]">
                <div className="flex items-center gap-2.5 text-xs">
                  <Wrench className="w-4 h-4 text-[#1B5888]" />
                  <span className="font-bold text-[#1A1A1A]">Njegoševa 24, Novi Sad</span>
                </div>
                <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-[8px] bg-[#1B5888] text-white text-xs font-bold">
                  <Plus className="w-3.5 h-3.5" />
                  {t("help_sim_report_issue")}
                </span>
              </div>
            </div>
          </AppWindowFrame>
        );

      case "agency-profile-team":
        return (
          <AppWindowFrame title={t("help_sim_team_mgmt")} badge="Balkan Dom d.o.o.">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E5E3DF] text-xs">
                <span className="font-mono text-[#666666]">PIB: 109482715 · Reg: 1428</span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] bg-[#1B5888] text-white font-bold">
                  <UserPlus className="w-3.5 h-3.5" />
                  {t("help_sim_invite_agent")}
                </span>
              </div>

              <div className="space-y-2">
                {[
                  { name: "Ana Kovačević", role: "Admin" },
                  { name: "Stefan Ilić", role: "Agent" },
                ].map((member) => (
                  <div
                    key={member.name}
                    className="p-2.5 rounded-[8px] bg-[#F8F7F5] border border-[#E5E3DF] flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-[#1B5888]" />
                      <span className="font-bold text-[#1A1A1A]">{member.name}</span>
                    </div>
                    <span className="px-2 py-0.5 rounded-[6px] bg-white border border-[#E5E3DF] font-bold text-[#4A4A4A]">
                      {member.role}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </AppWindowFrame>
        );

      case "agency-xml-leads":
        return (
          <AppWindowFrame title={t("help_sim_xml_feed")} badge="2 Portals · Live">
            <div className="space-y-3 text-xs">
              {[
                { name: "Halo Oglasi", file: "halooglasi.xml" },
                { name: "4zida", file: "4zida.xml" },
              ].map((portal) => (
                <div
                  key={portal.name}
                  className="p-3 rounded-[8px] bg-[#F8F7F5] border border-[#E5E3DF] flex flex-wrap items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="font-bold text-[#1A1A1A]">{portal.name}</span>
                      <span className="st-pill-paid">{t("help_sim_listings_live")}</span>
                    </div>
                    <p className="font-mono text-[#666666] truncate">
                      /api/feed/agency/{portal.file}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[6px] bg-[#E5EEF6] text-[#1B5888] font-bold flex-shrink-0">
                    <Copy className="w-3.5 h-3.5" />
                    {t("help_sim_copy_url")}
                  </span>
                </div>
              ))}

              <div className="pt-2 border-t border-[#E5E3DF] flex items-center justify-between text-[#666666]">
                <span className="font-semibold">{t("help_sim_xml_portal_logs")}</span>
                <span className="font-mono text-[#2A6E43] font-semibold">
                  {t("help_sim_xml_listings_pulled")}
                </span>
              </div>
            </div>
          </AppWindowFrame>
        );

      case "agency-edit-owners-menu":
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <AppWindowFrame title={t("help_sim_edit_owners")}>
              <div className="space-y-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-1 rounded-[6px] bg-[#E5EEF6] text-[#1B5888] font-bold">
                    {t("help_sim_primary_owner")}
                  </span>
                  <span className="font-mono font-semibold text-[#1A1A1A]">
                    {t("help_sim_share")}: 100%
                  </span>
                </div>
                <div className="flex gap-2">
                  <span className="px-2.5 py-1 rounded-[6px] bg-[#1B5888] text-white font-bold">
                    {t("help_sim_individual")}
                  </span>
                  <span className="px-2.5 py-1 rounded-[6px] border border-[#E5E3DF] text-[#4A4A4A] font-semibold">
                    {t("help_sim_company")}
                  </span>
                </div>
                <div className="p-2.5 rounded-[8px] bg-[#F8F7F5] border border-[#E5E3DF] font-semibold text-[#1A1A1A]">
                  Jelena Nikolić · jelena.nikolic@example.rs
                </div>
                <div className="w-full py-2 rounded-[8px] bg-[#1B5888] text-white text-center font-bold">
                  {t("help_sim_save_changes")}
                </div>
              </div>
            </AppWindowFrame>

            <AppWindowFrame title="Managed Properties">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between p-2.5 rounded-[8px] bg-[#F8F7F5] border border-[#E5E3DF] text-xs">
                  <span className="font-bold text-[#1A1A1A]">Njegoševa 24</span>
                  <span className="p-1 rounded-[6px] border-2 border-[#1B5888] bg-white text-[#1B5888]">
                    <MoreHorizontal className="w-4 h-4" />
                  </span>
                </div>
                <div className="rounded-[8px] border border-[#E5E3DF] bg-white shadow-sm divide-y divide-[#F0EEEA] text-xs">
                  <div className="px-3 py-2 text-[#4A4A4A]">
                    {t("help_sim_invite_tenant_title")}
                  </div>
                  <div className="px-3 py-2 bg-[#E5EEF6] text-[#1B5888] font-bold flex items-center gap-2">
                    <Mail className="w-3.5 h-3.5" />
                    {t("help_sim_landlord_invite")}
                  </div>
                </div>
              </div>
            </AppWindowFrame>
          </div>
        );

      case "agency-landlord-invite-preview":
        return (
          <AppWindowFrame title={t("help_sim_landlord_invite")}>
            <div className="space-y-3.5">
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                {["SR (Latin)", "SR (Кир)", "EN", "TR", "RU"].map((l, idx) => (
                  <span
                    key={l}
                    className={`px-2.5 py-1 rounded-[6px] font-bold ${
                      idx === 0
                        ? "bg-[#1B5888] text-white"
                        : "bg-[#F8F7F5] border border-[#E5E3DF] text-[#4A4A4A]"
                    }`}
                  >
                    {l}
                  </span>
                ))}
              </div>

              <div className="rounded-[8px] border border-[#E5E3DF] overflow-hidden">
                <div className="px-3.5 py-2 bg-[#1B5888] text-white text-xs font-bold flex items-center justify-between">
                  <span>Stanomer</span>
                  <span className="opacity-85">Balkan Dom d.o.o.</span>
                </div>
                <div className="p-3.5 bg-[#F8F7F5] text-xs text-[#4A4A4A] space-y-1.5">
                  <p className="font-bold text-[#1A1A1A]">{t("help_sim_email_preview")}</p>
                  <p>Njegoševa 24, Novi Sad · jelena.nikolic@example.rs</p>
                </div>
              </div>

              <div className="flex justify-end">
                <span className="inline-flex items-center gap-2 px-4 py-2 rounded-[10px] bg-[#1B5888] text-white text-xs font-bold">
                  <Mail className="w-3.5 h-3.5" />
                  {t("help_sim_send_invite")}
                </span>
              </div>
            </div>
          </AppWindowFrame>
        );

      case "agency-pending-approvals":
        return (
          <AppWindowFrame title="Finance & Payments">
            <div className="space-y-3.5">
              <div className="grid grid-cols-3 gap-2.5 text-center">
                <div className="p-2.5 rounded-[8px] bg-[#FBF1DC]/60 border-2 border-[#8A5206]/40">
                  <p className="font-mono text-lg font-semibold text-[#8A5206]">1</p>
                  <p className="text-xs font-bold text-[#4A4A4A]">
                    {t("help_sim_pending_approvals")}
                  </p>
                </div>
                <div className="p-2.5 rounded-[8px] bg-[#F8F7F5] border border-[#E5E3DF]">
                  <p className="font-mono text-lg font-semibold text-[#1A1A1A]">3</p>
                  <p className="text-xs font-bold text-[#666666]">
                    {t("help_sim_unentered_bills")}
                  </p>
                </div>
                <div className="p-2.5 rounded-[8px] bg-[#FBEAE6]/60 border border-[#A33C29]/25">
                  <p className="font-mono text-lg font-semibold text-[#A33C29]">1</p>
                  <p className="text-xs font-bold text-[#A33C29]">
                    {t("help_sim_overdue")}
                  </p>
                </div>
              </div>

              <div className="p-3 rounded-[8px] border border-[#E5E3DF] bg-[#F8F7F5] flex flex-wrap items-center justify-between gap-2 text-xs">
                <div>
                  <p className="font-bold text-[#1A1A1A]">Njegoševa 24, Novi Sad</p>
                  <p className="font-mono text-[#666666]">01.11.2026 · 500,00 EUR</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="st-pill-pending">{t("help_sim_pending_approvals")}</span>
                  <span className="p-1.5 rounded-[6px] bg-[#E6F3EA] text-[#2A6E43]">
                    <Check className="w-3.5 h-3.5" />
                  </span>
                  <span className="p-1.5 rounded-[6px] bg-[#FBEAE6] text-[#A33C29]">
                    <X className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            </div>
          </AppWindowFrame>
        );

      case "agency-approve-receipt":
        return (
          <AppWindowFrame title="Rent & Receipt History · Njegoševa 24">
            <div className="p-4 rounded-[10px] border-2 border-[#1B5888] bg-white space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="font-mono text-base font-semibold text-[#1A1A1A]">
                    500,00 EUR
                  </p>
                  <p className="text-xs text-[#666666]">11.2026 · {t("help_sim_monthly_rent")}</p>
                </div>
                <span className="st-pill-pending">{t("help_sim_awaiting")}</span>
              </div>

              <div className="pt-3 border-t border-[#E5E3DF] flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[6px] bg-[#E5EEF6] text-[#1B5888] text-xs font-bold">
                  <Receipt className="w-3.5 h-3.5" />
                  {t("help_sim_view_receipt")}
                </span>
                <div className="flex items-center gap-2">
                  <span className="px-3.5 py-1.5 rounded-[8px] bg-[#1B5888] text-white text-xs font-bold">
                    {t("help_sim_approve_payment")}
                  </span>
                  <span className="px-2.5 py-1.5 rounded-[8px] text-[#A33C29] text-xs font-bold">
                    {t("help_sim_reject")}
                  </span>
                </div>
              </div>
            </div>
          </AppWindowFrame>
        );

      case "agency-eop-registry":
        return (
          <AppWindowFrame title={t("help_sim_eop_title")} badge={t("help_sim_eop_ready")}>
            <div className="space-y-2 text-xs">
              {[
                { no: "#2026-041", addr: "Njegoševa 24, Novi Sad", val: "500,00 EUR" },
                { no: "#2026-040", addr: "Bulevar Oslobođenja 88", val: "750,00 EUR" },
              ].map((row) => (
                <div
                  key={row.no}
                  className="p-3 rounded-[8px] bg-[#F8F7F5] border border-[#E5E3DF] flex flex-wrap items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono font-semibold text-[#1B5888]">{row.no}</span>
                    <span className="font-bold text-[#1A1A1A]">{row.addr}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-semibold text-[#1A1A1A]">{row.val}</span>
                    <span className="st-pill-paid">{t("help_sim_eop_ready")}</span>
                  </div>
                </div>
              ))}
            </div>
          </AppWindowFrame>
        );

      case "agency-aml-scoring":
        return (
          <AppWindowFrame title={t("help_sim_aml_title")} badge="ZSPNFT">
            <div className="space-y-3">
              <div className="p-3.5 rounded-[8px] bg-[#F8F7F5] border border-[#E5E3DF] flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="w-5 h-5 text-[#1B5888]" />
                  <div>
                    <p className="text-sm font-bold text-[#1A1A1A]">Marko Petrović</p>
                    <p className="text-xs text-[#666666]">KYC · ID Verified</p>
                  </div>
                </div>
                <span className="st-pill-paid">{t("help_sim_aml_low")}</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                <div className="p-2.5 rounded-[8px] border border-[#E5E3DF] bg-white font-semibold text-[#4A4A4A] flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#2A6E43]" />
                  <span>{t("help_sim_aml_pep")}</span>
                </div>
                <div className="p-2.5 rounded-[8px] border border-[#E5E3DF] bg-white font-semibold text-[#4A4A4A] flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#2A6E43]" />
                  <span>{t("help_sim_aml_country")}</span>
                </div>
              </div>
            </div>
          </AppWindowFrame>
        );

      case "bill-upload-approval":
        return (
          <AppWindowFrame
            title={t("help_sim_bill_approval_title")}
            badge={t("help_sim_awaiting")}
          >
            <div className="space-y-3">
              <div className="p-3.5 rounded-[8px] bg-[#F8F7F5] border border-[#E5E3DF] flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-bold text-[#1B5888] mb-0.5">
                    {t("help_sim_landlord_uploaded_bill")}
                  </p>
                  <p className="font-mono text-base font-semibold text-[#1A1A1A]">
                    8.450 RSD · Infostan
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[6px] bg-white border border-[#E5E3DF] text-xs font-bold text-[#1B5888]">
                  <FileText className="w-3.5 h-3.5" />
                  PDF
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                <span className="px-3 py-1.5 rounded-[8px] bg-[#FBEAE6] text-[#A33C29] text-xs font-bold">
                  {t("help_sim_reject_unentered")}
                </span>
                <span className="px-3.5 py-1.5 rounded-[8px] bg-[#1B5888] text-white text-xs font-bold">
                  {t("help_sim_approve_create_debt")}
                </span>
              </div>
            </div>
          </AppWindowFrame>
        );

      case "maintenance-cost-offset":
        return (
          <AppWindowFrame
            title={t("help_sim_maint_cost_title")}
            badge={t("help_sim_awaiting")}
          >
            <div className="space-y-3.5 text-xs">
              <div>
                <p className="font-bold text-[#666666] mb-1.5">
                  {t("help_sim_paid_by_label")}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  <span className="px-2.5 py-1 rounded-[6px] bg-[#1B5888] text-white font-bold">
                    {t("help_sim_payer_tenant")}
                  </span>
                  <span className="px-2.5 py-1 rounded-[6px] bg-[#F8F7F5] border border-[#E5E3DF] text-[#4A4A4A] font-semibold">
                    {t("help_sim_payer_landlord")}
                  </span>
                  <span className="px-2.5 py-1 rounded-[6px] bg-[#F8F7F5] border border-[#E5E3DF] text-[#4A4A4A] font-semibold">
                    {t("help_sim_payer_agency")}
                  </span>
                </div>
              </div>

              <div className="p-3 rounded-[8px] bg-[#F8F7F5] border border-[#E5E3DF] flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-mono text-base font-semibold text-[#1A1A1A]">
                    65,00 EUR
                  </p>
                  <p className="text-[#4A4A4A] font-semibold">
                    {t("help_sim_settlement_offset")} / {t("help_sim_settlement_charge")}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[6px] bg-[#E5EEF6] text-[#1B5888] font-bold">
                  <Receipt className="w-3.5 h-3.5" />
                  {t("help_sim_view_receipt")}
                </span>
              </div>

              <div className="flex items-center justify-end gap-2">
                <span className="px-3 py-1.5 rounded-[8px] bg-[#FBEAE6] text-[#A33C29] font-bold">
                  {t("help_sim_reject")}
                </span>
                <span className="px-3.5 py-1.5 rounded-[8px] bg-[#1B5888] text-white font-bold">
                  {t("help_sim_approve_payment")}
                </span>
              </div>
            </div>
          </AppWindowFrame>
        );

      case "agency-advance-charge":
        return (
          <AppWindowFrame
            title={t("help_sim_payer_agency")}
            badge="Agency Advance"
          >
            <div className="space-y-3.5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-[8px] bg-[#F8F7F5] border border-[#E5E3DF]">
                <div>
                  <p className="font-bold text-[#1A1A1A]">Njegoševa 24, Novi Sad</p>
                  <p className="font-mono text-base font-semibold text-[#1A1A1A] mt-0.5">
                    85,00 EUR
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[6px] bg-white border border-[#E5E3DF] text-[#1B5888] font-bold">
                  <Upload className="w-3.5 h-3.5" />
                  invoice_repair.pdf
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                <span className="px-3 py-1.5 rounded-[6px] bg-[#1B5888] text-white font-bold">
                  {t("help_sim_charge_landlord")}
                </span>
                <span className="px-3 py-1.5 rounded-[6px] bg-[#F8F7F5] border border-[#E5E3DF] text-[#4A4A4A] font-semibold">
                  {t("help_sim_charge_tenant")}
                </span>
              </div>

              <div className="flex justify-end pt-1">
                <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[10px] bg-[#1B5888] text-white font-bold">
                  <Check className="w-3.5 h-3.5" />
                  {t("help_sim_save_create_charge")}
                </span>
              </div>
            </div>
          </AppWindowFrame>
        );

      case "maintenance-reimbursement-close":
        return (
          <AppWindowFrame
            title={`Finance & Payments · ${t("help_sim_unpaid_maintenance")}`}
            badge={t("help_sim_awaiting")}
          >
            <div className="p-4 rounded-[10px] border-2 border-[#1B5888] bg-white space-y-3 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-bold text-[#1A1A1A]">
                    {t("help_sim_counterparty_receipt")}
                  </p>
                  <p className="font-mono text-base font-semibold text-[#1A1A1A] mt-0.5">
                    85,00 EUR · Njegoševa 24
                  </p>
                </div>
                <span className="st-pill-pending">{t("help_sim_awaiting")}</span>
              </div>

              <div className="pt-3 border-t border-[#E5E3DF] flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[6px] bg-[#E5EEF6] text-[#1B5888] font-bold">
                  <Receipt className="w-3.5 h-3.5" />
                  {t("help_sim_view_receipt")}
                </span>
                <div className="flex items-center gap-2">
                  <span className="px-3.5 py-1.5 rounded-[8px] bg-[#1B5888] text-white font-bold">
                    {t("help_sim_approve_payment")}
                  </span>
                  <span className="px-2.5 py-1.5 rounded-[8px] text-[#A33C29] font-bold">
                    {t("help_sim_reject")}
                  </span>
                </div>
              </div>
            </div>
          </AppWindowFrame>
        );

      case "agency-listings-portfolio":
        return (
          <AppWindowFrame title="Agency Panel · Listings" badge={t("help_sim_listings_live")}>
            <div className="space-y-3.5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="grid grid-cols-3 gap-2 flex-1">
                  <div className="p-2.5 rounded-[8px] bg-[#E6F3EA]/60 border border-[#2A6E43]/25 text-center">
                    <p className="font-mono text-base font-semibold text-[#2A6E43]">12</p>
                    <p className="font-bold text-[#4A4A4A]">{t("help_sim_listings_live")}</p>
                  </div>
                  <div className="p-2.5 rounded-[8px] bg-[#F8F7F5] border border-[#E5E3DF] text-center">
                    <p className="font-mono text-base font-semibold text-[#1A1A1A]">3</p>
                    <p className="font-bold text-[#666666]">{t("help_sim_listings_paused")}</p>
                  </div>
                  <div className="p-2.5 rounded-[8px] bg-[#E5EEF6]/60 border border-[#1B5888]/25 text-center">
                    <p className="font-mono text-base font-semibold text-[#1B5888]">8</p>
                    <p className="font-bold text-[#4A4A4A]">{t("help_sim_listings_rented")}</p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 px-3 py-2 rounded-[8px] bg-[#1B5888] text-white font-bold">
                  <Plus className="w-3.5 h-3.5" />
                  {t("help_sim_listings_new")}
                </span>
              </div>

              <div className="p-3 rounded-[8px] bg-[#F8F7F5] border border-[#E5E3DF] flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-bold text-[#1A1A1A]">Njegoševa 24, Novi Sad</p>
                  <p className="font-mono text-[#666666]">2.0 · 54 m² · 500,00 EUR</p>
                </div>
                <span className="st-pill-paid">{t("help_sim_listings_live")}</span>
              </div>
            </div>
          </AppWindowFrame>
        );

      case "agency-listing-handover":
        return (
          <AppWindowFrame title={t("help_sim_listings_close_title")}>
            <div className="space-y-3.5 text-xs">
              <div className="flex flex-wrap gap-2">
                <span className="px-3 py-1.5 rounded-[6px] bg-[#1B5888] text-white font-bold">
                  {t("help_sim_listings_rented")}
                </span>
                <span className="px-3 py-1.5 rounded-[6px] bg-[#F8F7F5] border border-[#E5E3DF] text-[#4A4A4A] font-semibold">
                  {t("help_sim_listings_sold")}
                </span>
              </div>

              <div className="p-3 rounded-[8px] bg-[#E5EEF6]/55 border border-[#1B5888]/25 flex items-center gap-2.5">
                <span className="w-4 h-4 rounded-[4px] bg-[#1B5888] text-white flex items-center justify-center flex-shrink-0">
                  <Check className="w-3 h-3" />
                </span>
                <span className="font-bold text-[#1B5888]">
                  {t("help_sim_listings_handover")}
                </span>
              </div>

              <div className="flex justify-end">
                <span className="px-4 py-2 rounded-[10px] bg-[#1B5888] text-white font-bold">
                  {t("help_sim_listings_confirm_close")}
                </span>
              </div>
            </div>
          </AppWindowFrame>
        );

      case "agency-leads-crm":
        return (
          <AppWindowFrame title="Agency Panel · CRM" badge={`4 ${t("help_sim_leads_new")}`}>
            <div className="space-y-3 text-xs">
              <div className="p-4 rounded-[10px] bg-[#F8F7F5] border border-[#E5E3DF] space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-[6px] bg-[#E5EEF6] text-[#1B5888] font-bold">
                      {t("help_sim_leads_new")}
                    </span>
                    <span className="px-2 py-0.5 rounded-[6px] bg-white border border-[#E5E3DF] text-[#4A4A4A] font-semibold">
                      {t("help_sim_leads_viewing")}
                    </span>
                  </div>
                  <span className="font-mono text-[#666666]">29.11.2026</span>
                </div>

                <div>
                  <p className="text-sm font-bold text-[#1A1A1A]">
                    Milan Jovanović · Njegoševa 24, Novi Sad
                  </p>
                  <p className="text-[#4A4A4A] mt-0.5">{t("help_sim_leads_note")}</p>
                </div>

                <div className="pt-2 border-t border-[#E5E3DF] flex flex-wrap items-center gap-2">
                  <span className="px-3 py-1.5 rounded-[8px] bg-[#1B5888] text-white font-bold">
                    {t("help_sim_leads_whatsapp")}
                  </span>
                  <span className="px-3 py-1.5 rounded-[8px] bg-white border border-[#E5E3DF] text-[#1A1A1A] font-bold">
                    {t("help_sim_leads_assign_task")}
                  </span>
                </div>
              </div>
            </div>
          </AppWindowFrame>
        );

      case "agency-storefront-preview":
        return (
          <AppWindowFrame
            title={t("help_sim_storefront_url")}
            badge={t("help_sim_storefront_live_badge")}
          >
            <div className="space-y-3.5 text-xs">
              <div className="p-3.5 rounded-[8px] bg-[#1B5888] text-white flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="w-7 h-7 rounded-[6px] bg-white text-[#1B5888] font-bold flex items-center justify-center">
                    BD
                  </span>
                  <div>
                    <p className="font-bold text-sm">Balkan Dom d.o.o.</p>
                    <p className="opacity-85">Novi Sad · Beograd</p>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-[6px] bg-white/15 font-bold">
                  SR / EN / TR / RU
                </span>
              </div>

              <div className="p-3.5 rounded-[8px] border border-[#E5E3DF] bg-[#F8F7F5] flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-[#1A1A1A]">Njegoševa 24, Novi Sad</p>
                  <p className="font-mono text-[#4A4A4A] font-semibold">
                    2.0 · 54 m² · 500,00 EUR
                  </p>
                </div>
                <span className="px-3.5 py-1.5 rounded-[8px] bg-[#1B5888] text-white font-bold">
                  {t("help_sim_storefront_request")}
                </span>
              </div>
            </div>
          </AppWindowFrame>
        );

      case "agency-storefront-settings":
        return (
          <AppWindowFrame title={t("help_sim_settings_title")}>
            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3 rounded-[8px] bg-[#F8F7F5] border border-[#E5E3DF] flex items-center justify-between">
                  <span className="font-bold text-[#4A4A4A]">
                    {t("help_sim_settings_brand_color")}
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-mono font-semibold text-[#1A1A1A]">
                    <span className="w-4 h-4 rounded-[4px] bg-[#1B5888] border border-[#E5E3DF]" />
                    #1B5888
                  </span>
                </div>

                <div className="p-3 rounded-[8px] bg-[#F8F7F5] border border-[#E5E3DF] flex items-center justify-between">
                  <span className="font-bold text-[#4A4A4A]">URL</span>
                  <span className="font-mono font-semibold text-[#1B5888]">
                    /agencija/balkan-dom
                  </span>
                </div>
              </div>

              <div className="p-3 rounded-[8px] bg-[#F8F7F5] border border-[#E5E3DF] flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-bold text-[#4A4A4A]">
                    {t("help_sim_settings_custom_domain")}
                  </p>
                  <p className="font-mono font-semibold text-[#1A1A1A]">
                    nekretnine.balkandom.rs
                  </p>
                </div>
                <span className="st-pill-paid">
                  <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                  {t("help_sim_settings_verified")}
                </span>
              </div>

              <div className="flex justify-end">
                <span className="px-4 py-2 rounded-[10px] bg-[#1B5888] text-white font-bold">
                  {t("help_sim_save_changes")}
                </span>
              </div>
            </div>
          </AppWindowFrame>
        );

      case "agency-tasks-board":
        return (
          <AppWindowFrame title={t("help_sim_tasks_title")}>
            <div className="space-y-3 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <span className="px-2.5 py-1 rounded-[6px] bg-[#E5EEF6] text-[#1B5888] font-bold">
                    {t("help_sim_tasks_todo")} · 2
                  </span>
                  <span className="px-2.5 py-1 rounded-[6px] bg-[#FBF1DC] text-[#8A5206] font-bold">
                    {t("help_sim_in_progress")} · 1
                  </span>
                  <span className="px-2.5 py-1 rounded-[6px] bg-[#E6F3EA] text-[#2A6E43] font-bold">
                    {t("help_sim_tasks_done")} · 5
                  </span>
                </div>
                <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-[8px] bg-[#1B5888] text-white font-bold">
                  <Plus className="w-3.5 h-3.5" />
                  {t("help_sim_tasks_new")}
                </span>
              </div>

              <div className="space-y-2">
                {[
                  {
                    title: t("help_sim_tasks_t1"),
                    source: t("help_sim_tasks_src_crm"),
                    assignee: "Stefan Ilić",
                    due: "30.11.2026",
                    pillClass: "st-pill-partial",
                    status: t("help_sim_tasks_todo"),
                  },
                  {
                    title: t("help_sim_tasks_t2"),
                    source: t("help_sim_tasks_src_maint"),
                    assignee: "Ana Kovačević",
                    due: "30.11.2026",
                    pillClass: "st-pill-pending",
                    status: t("help_sim_in_progress"),
                  },
                  {
                    title: t("help_sim_tasks_t3"),
                    source: t("help_sim_tasks_src_listing"),
                    assignee: "Stefan Ilić",
                    due: "02.12.2026",
                    pillClass: "st-pill-paid",
                    status: t("help_sim_tasks_done"),
                  },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="p-3 rounded-[8px] bg-[#F8F7F5] border border-[#E5E3DF] flex flex-wrap items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="font-bold text-[#1A1A1A] truncate">{item.title}</p>
                      <div className="flex flex-wrap items-center gap-2 mt-1">
                        <span className="px-2 py-0.5 rounded-[6px] bg-white border border-[#E5E3DF] font-bold text-[#1B5888]">
                          {item.source}
                        </span>
                        <span className="text-[#4A4A4A] font-semibold">
                          {item.assignee}
                        </span>
                        <span className="font-mono text-[#666666]">{item.due}</span>
                      </div>
                    </div>
                    <span className={item.pillClass}>{item.status}</span>
                  </div>
                ))}
              </div>
            </div>
          </AppWindowFrame>
        );

      case "agency-modules-selector":
        return (
          <AppWindowFrame
            title={t("help_sim_modules_title")}
            badge={t("help_sim_modules_bundle_badge")}
          >
            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-[10px] border-2 border-[#1B5888] bg-[#E5EEF6]/35 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-[#1A1A1A]">
                      {t("help_mod_portfolio")}
                    </span>
                    <span className="w-4 h-4 rounded-[4px] bg-[#1B5888] text-white flex items-center justify-center flex-shrink-0">
                      <Check className="w-3 h-3" />
                    </span>
                  </div>
                  <p className="text-[#4A4A4A] leading-snug">
                    {t("help_sim_modules_m1_items")}
                  </p>
                </div>

                <div className="p-3.5 rounded-[10px] border-2 border-[#1B5888] bg-[#E5EEF6]/35 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-[#1A1A1A]">
                      {t("help_mod_pm")}
                    </span>
                    <span className="w-4 h-4 rounded-[4px] bg-[#1B5888] text-white flex items-center justify-center flex-shrink-0">
                      <Check className="w-3 h-3" />
                    </span>
                  </div>
                  <p className="text-[#4A4A4A] leading-snug">
                    {t("help_sim_modules_m2_items")}
                  </p>
                </div>
              </div>

              <div className="p-3 rounded-[8px] bg-[#E6F3EA]/70 border border-[#2A6E43]/25 text-[#2A6E43] font-bold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                <span>{t("help_sim_modules_cross_note")}</span>
              </div>
            </div>
          </AppWindowFrame>
        );

      case "notifications-security":
        return (
          <AppWindowFrame title={t("help_sim_notif_title")}>
            <div className="space-y-2.5 text-xs">
              <div className="p-3 rounded-[8px] bg-[#FBF1DC]/55 border border-[#8A5206]/25 flex items-center gap-2.5">
                <Bell className="w-4 h-4 text-[#8A5206] flex-shrink-0" />
                <span className="font-bold text-[#1A1A1A]">{t("help_sim_notif_1")}</span>
              </div>
              <div className="p-3 rounded-[8px] bg-[#E6F3EA]/55 border border-[#2A6E43]/25 flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#2A6E43] flex-shrink-0" />
                <span className="font-bold text-[#1A1A1A]">{t("help_sim_notif_2")}</span>
              </div>
              <div className="pt-2 border-t border-[#E5E3DF] flex justify-end">
                <span className="px-3.5 py-1.5 rounded-[8px] bg-[#E5EEF6] text-[#1B5888] font-bold">
                  {t("help_sim_reset_pw")}
                </span>
              </div>
            </div>
          </AppWindowFrame>
        );

      case "lease-renewal-close":
        return (
          <AppWindowFrame title={t("help_sim_lease_renew_title")} badge="01.09.2027">
            <div className="space-y-3 text-xs">
              <div className="p-3 rounded-[8px] bg-[#F8F7F5] border border-[#E5E3DF] flex items-center justify-between gap-2">
                <span className="font-bold text-[#1A1A1A]">Njegoševa 24, Novi Sad</span>
                <span className="font-mono font-semibold text-[#1B5888]">
                  {t("help_sim_deposit_check")}
                </span>
              </div>
              <div className="flex flex-wrap gap-2 justify-end">
                <span className="px-3.5 py-2 rounded-[8px] bg-[#FBEAE6] text-[#A33C29] font-bold">
                  {t("help_sim_end_lease")}
                </span>
                <span className="px-3.5 py-2 rounded-[8px] bg-[#1B5888] text-white font-bold">
                  {t("help_sim_extend_lease")}
                </span>
              </div>
            </div>
          </AppWindowFrame>
        );

      case "agency-billing-invoices":
        return (
          <AppWindowFrame title={t("help_sim_billing_title")} badge="Stanomer Standard">
            <div className="space-y-3 text-xs">
              <div className="p-3 rounded-[8px] bg-[#F8F7F5] border border-[#E5E3DF] flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-[#666666] font-semibold">{t("help_sim_next_billing")}</p>
                  <p className="font-mono font-bold text-[#1A1A1A]">01.12.2026</p>
                </div>
                <span className="st-pill-paid">{t("help_sim_paid")}</span>
              </div>
              <div className="p-3 rounded-[8px] border border-[#E5E3DF] bg-white flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="font-mono font-bold text-[#1B5888]">INV-2026-011</span>
                  <span className="font-mono text-[#4A4A4A]">104,00 EUR</span>
                </div>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[6px] bg-[#E5EEF6] text-[#1B5888] font-bold">
                  <FileText className="w-3.5 h-3.5" />
                  {t("help_sim_download_pdf")}
                </span>
              </div>
            </div>
          </AppWindowFrame>
        );

      case "agency-recommendation-qr":
        return (
          <AppWindowFrame title={t("help_sim_rec_title")} badge="Preporuka">
            <div className="space-y-3 text-xs">
              <div className="p-3.5 rounded-[8px] bg-[#F8F7F5] border border-[#E5E3DF] flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-bold text-[#1A1A1A]">{t("help_sim_rec_qr_ready")}</p>
                  <p className="font-mono text-[#666666]">stanomer.online/agency-referral</p>
                </div>
                <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-[8px] bg-[#1B5888] text-white font-bold">
                  <Copy className="w-3.5 h-3.5" />
                  {t("help_sim_copy_url")}
                </span>
              </div>
              <div className="p-3 rounded-[8px] bg-[#E5EEF6]/55 border border-[#1B5888]/20 font-bold text-[#1B5888]">
                {t("help_sim_rec_otp_login")}
              </div>
            </div>
          </AppWindowFrame>
        );

      case "agency-dashboard-cockpit":
        return (
          <AppWindowFrame
            title={t("help_sim_dash_title")}
            badge={t("help_sim_dash_onboarding")}
          >
            <div className="space-y-3 text-xs">
              <div className="w-full h-2 rounded-full bg-[#F8F7F5] border border-[#E5E3DF] overflow-hidden">
                <div className="w-3/4 h-full bg-[#1B5888] rounded-full" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div className="p-3 rounded-[8px] bg-[#FBEAE6]/60 border border-[#A33C29]/25">
                  <p className="font-mono text-base font-semibold text-[#A33C29]">2 · 1.000 EUR</p>
                  <p className="font-bold text-[#A33C29]">{t("help_sim_dash_overdue")}</p>
                </div>
                <div className="p-3 rounded-[8px] bg-[#FBF1DC]/60 border border-[#8A5206]/25">
                  <p className="font-mono text-base font-semibold text-[#8A5206]">3</p>
                  <p className="font-bold text-[#4A4A4A]">{t("help_sim_pending_approvals")}</p>
                </div>
                <div className="p-3 rounded-[8px] bg-[#E5EEF6]/60 border border-[#1B5888]/25">
                  <p className="font-mono text-base font-semibold text-[#1B5888]">2</p>
                  <p className="font-bold text-[#4A4A4A]">{t("help_sim_dash_expiring")}</p>
                </div>
              </div>
            </div>
          </AppWindowFrame>
        );

      case "agency-finance-action-report":
        return (
          <AppWindowFrame title="Finance & Payments">
            <div className="space-y-3.5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#E5E3DF]">
                <div className="flex items-center gap-1.5">
                  <span className="px-3 py-1.5 rounded-[8px] bg-[#1B5888] text-white font-bold">
                    {t("help_sim_fin_action_tab")}
                  </span>
                  <span className="px-3 py-1.5 rounded-[8px] bg-[#F8F7F5] border border-[#E5E3DF] text-[#4A4A4A] font-bold">
                    {t("help_sim_fin_report_tab")}
                  </span>
                </div>
                <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-[8px] bg-[#E5EEF6] text-[#1B5888] font-bold">
                  <FileText className="w-3.5 h-3.5" />
                  {t("help_sim_fin_export")}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="p-3 rounded-[8px] bg-[#E6F3EA]/60 border border-[#2A6E43]/25">
                  <p className="text-[#2A6E43] font-bold">{t("help_sim_collected_rent")}</p>
                  <p className="font-mono text-base font-semibold text-[#1A1A1A] mt-0.5">
                    3.250,00 EUR
                  </p>
                </div>
                <div className="p-3 rounded-[8px] bg-[#F8F7F5] border border-[#E5E3DF]">
                  <p className="text-[#4A4A4A] font-bold">{t("help_sim_fin_inst_bills")}</p>
                  <p className="font-mono text-base font-semibold text-[#1A1A1A] mt-0.5">
                    24.800 RSD
                  </p>
                </div>
              </div>
            </div>
          </AppWindowFrame>
        );

      case "property-bulk-paid-audit":
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <AppWindowFrame title={t("help_sim_bulk_title")}>
              <div className="space-y-3">
                <div className="p-3 rounded-[8px] bg-[#F8F7F5] border border-[#E5E3DF] flex items-center justify-between">
                  <span className="font-bold text-[#1A1A1A]">{t("help_sim_bulk_methods")}</span>
                  <span className="font-mono font-semibold text-[#1B5888]">29.11.2026</span>
                </div>
                <div className="w-full py-2 rounded-[8px] bg-[#1B5888] text-white text-center font-bold">
                  {t("help_sim_bulk_btn")}
                </div>
                <div className="p-2.5 rounded-[8px] bg-[#E5EEF6]/55 border border-[#1B5888]/20 text-[#1B5888] font-bold text-center">
                  {t("help_sim_relist_badge")}
                </div>
              </div>
            </AppWindowFrame>

            <AppWindowFrame title={t("help_sim_audit_title")}>
              <div className="space-y-2.5">
                <div className="flex gap-1.5">
                  <span className="px-2.5 py-1 rounded-[6px] bg-[#1B5888] text-white font-bold">
                    {t("help_sim_audit_all")}
                  </span>
                  <span className="px-2.5 py-1 rounded-[6px] bg-[#F8F7F5] border border-[#E5E3DF] text-[#4A4A4A] font-semibold">
                    {t("help_sim_audit_sys")}
                  </span>
                  <span className="px-2.5 py-1 rounded-[6px] bg-[#F8F7F5] border border-[#E5E3DF] text-[#4A4A4A] font-semibold">
                    {t("help_sim_audit_manual")}
                  </span>
                </div>
                <div className="p-2.5 rounded-[8px] bg-[#F8F7F5] border border-[#E5E3DF] font-semibold text-[#1A1A1A]">
                  {t("help_sim_audit_manual_sample")}
                </div>
                <div className="p-2.5 rounded-[8px] bg-white border border-[#E5E3DF] text-[#666666]">
                  {t("help_sim_audit_signed")} · 27.11.2026
                </div>
              </div>
            </AppWindowFrame>
          </div>
        );
    }
  };

  return (
    <figure className="mt-4 space-y-2">
      {renderContent()}
      <figcaption className="text-xs font-medium text-[#666666] px-1">
        {t(captionKey)}
      </figcaption>
    </figure>
  );
}
