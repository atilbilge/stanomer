import type { Metadata } from "next";
import { Navbar } from "../components/Navbar";
import { NotFoundClient } from "./NotFoundClient";

export const metadata: Metadata = {
  title: "404 | Stanomer",
  robots: {
    index: false,
    follow: false,
  },
};

export default function NotFound() {
  return (
    <>
      <Navbar />
      <NotFoundClient />
    </>
  );
}
