"use client";

import React, { useEffect } from "react";
import { SupportContent } from "../../support/SupportContent";
import { useLanguage } from "../../../components/LanguageProvider";

export function TrSupportClient() {
  const { setLang } = useLanguage();

  useEffect(() => {
    setLang("TR");
  }, [setLang]);

  return <SupportContent />;
}
