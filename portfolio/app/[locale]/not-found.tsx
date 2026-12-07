"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

export default function NotFound() {
  const t = useTranslations("notFound");

  return (
    <div className="wrap py-32 text-center">
      <p className="label text-acc">ERR / 404</p>
      <h1 className="h-display mt-6 text-fg">{t("title")}</h1>
      <p className="lead mx-auto mt-5 max-w-md">{t("text")}</p>
      <Link href="/" className="btn btn-primary mt-9">
        {t("back")}
      </Link>
    </div>
  );
}
